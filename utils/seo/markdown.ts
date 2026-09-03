import { Index } from '@/registry/index';

/**
 * Turns a doc's MDX into plain markdown for `/docs/<slug>.md`, `/llms.txt` and
 * `/llms-full.txt`.
 *
 * The two custom tags are the whole problem. `<ComponentSource>` carries its
 * snippet in a `code={`…`}` template literal, and `<ComponentPreview>` renders
 * an example whose source lives in the registry — so a reader who only gets the
 * raw MDX sees tag names where the code should be. Both are expanded into
 * fenced blocks here.
 */

/**
 * Finds the `/>` that closes a self-closing JSX tag, ignoring anything inside a
 * quote or template literal. A naive search breaks immediately, because
 * ``code={`<Button />`}`` contains a `/>` that is not the tag's own.
 */
const findTagEnd = (input: string, from: number): number => {
  let quote: string | null = null;

  for (let i = from; i < input.length; i += 1) {
    const char = input[i];

    if (quote) {
      if (char === '\\') i += 1;
      else if (char === quote) quote = null;
      continue;
    }

    if (char === '`' || char === "'" || char === '"') quote = char;
    else if (char === '/' && input[i + 1] === '>') return i + 2;
  }

  return -1;
};

/** Reads a `prop={`…`}` template-literal value, honouring backslash escapes. */
const readTemplateProp = (attrs: string, prop: string): string | undefined => {
  const opener = `${prop}={\``;
  const start = attrs.indexOf(opener);
  if (start === -1) return undefined;

  let value = '';
  for (let i = start + opener.length; i < attrs.length; i += 1) {
    const char = attrs[i];
    if (char === '\\') {
      value += attrs[i + 1] ?? '';
      i += 1;
      continue;
    }
    if (char === '`') return value;
    value += char;
  }

  return value;
};

/** Root-level function "readStringProp" should have a JSDoc comment */
const readStringProp = (attrs: string, prop: string): string | undefined =>
  new RegExp(`${prop}=['"]([^'"]*)['"]`).exec(attrs)?.[1];

/*
 * Mirrors ComponentSource's own inference (explicit prop, then the title's file
 * extension, then tsx) with one addition: shell snippets are labelled `bash`
 * rather than inheriting the tsx default, since a reader acting on an install
 * command should not be told it is TypeScript.
 */
/** Root-level function "inferLanguage" should have a JSDoc comment */
const inferLanguage = (code: string, attrs: string): string => {
  const explicit = readStringProp(attrs, 'language');
  if (explicit) return explicit;

  const title = readStringProp(attrs, 'title');
  if (title?.includes('.')) return title.split('.').pop() as string;

  const firstLine = code.trimStart().split('\n')[0] ?? '';
  if (/^(npx|npm|pnpm|yarn|bun|#)\s/.test(firstLine)) return 'bash';
  if (code.trimStart().startsWith('{')) return 'json';

  return 'tsx';
};

/** Root-level function "fence" should have a JSDoc comment */
const fence = (code: string, language: string): string =>
  `\`\`\`${language}\n${code.trim()}\n\`\`\``;

/** Expands `<ComponentSource>` into a fenced block, from whichever prop carries the code. */
const expandSource = (attrs: string): string => {
  const direct = readTemplateProp(attrs, 'code');
  if (direct) return fence(direct, inferLanguage(direct, attrs));

  const name = readStringProp(attrs, 'name');
  const registered = name ? Index[name]?.code : undefined;
  if (registered) return fence(registered, inferLanguage(registered, attrs));

  const src = readStringProp(attrs, 'src');
  return src ? `_Source: \`${src}\`_` : '';
};

/** Expands `<ComponentPreview>` into the example's registry source. */
const expandPreview = (attrs: string): string => {
  const name = readStringProp(attrs, 'name');
  if (!name) return '';

  const entry = Index[name];
  if (!entry?.code) return `_Example: ${name}_`;

  const heading = entry.description ? `_${entry.description}_\n\n` : '';
  return `${heading}${fence(entry.code, 'tsx')}`;
};

const EXPANDERS: Record<string, (attrs: string) => string> = {
  ComponentSource: expandSource,
  ComponentPreview: expandPreview,
  ComponentPreviewTabs: expandPreview,
};

const TAG_START = /<(ComponentSource|ComponentPreviewTabs|ComponentPreview)[\s/>]/;

/** Replaces every custom tag in the body with its markdown equivalent. */
const expandTags = (body: string): string => {
  let rest = body;
  let output = '';

  for (;;) {
    const match = TAG_START.exec(rest);
    if (!match) return output + rest;

    const tagStart = match.index;
    const attrsFrom = tagStart + match[0].length - 1;
    const tagEnd = findTagEnd(rest, attrsFrom);

    // An unterminated tag means the file is malformed; emit the remainder
    // verbatim rather than silently truncating the page.
    if (tagEnd === -1) return output + rest;

    const attrs = rest.slice(attrsFrom, tagEnd - 2);
    output += rest.slice(0, tagStart) + EXPANDERS[match[1]](attrs);
    rest = rest.slice(tagEnd);
  }
};

const FRONTMATTER = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/;

/** Strips frontmatter and expands custom tags, leaving the page's own markdown. */
export const mdxToMarkdown = (mdx: string): string =>
  expandTags(mdx.replace(FRONTMATTER, ''))
    .replace(/\n{3,}/g, '\n\n')
    .trim();
