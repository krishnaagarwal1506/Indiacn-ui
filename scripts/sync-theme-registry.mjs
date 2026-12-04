/** Mirrors the token blocks in app/globals.css into the `theme` item of registry.json. */

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// Strip comments first: a comment that mentions `--token: value;` would otherwise
// be read as a declaration and swallow the real one that follows it.
const CSS = readFileSync(resolve(ROOT, 'app/globals.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const REGISTRY_PATH = resolve(ROOT, 'registry.json');

const CHECK = process.argv.includes('--check');

/** Custom properties declared directly inside a top-level block. */
function readBlock(opening) {
  const lines = CSS.split('\n');
  const start = lines.findIndex(l => l.trim().startsWith(`${opening} {`));
  if (start === -1) throw new Error(`block not found: ${opening}`);
  const end = lines.findIndex((l, i) => i > start && l.trim() === '}');
  const body = lines.slice(start + 1, end).join('\n');
  const out = {};
  // Values may span multiple lines (multi-part shadows), so match across newlines.
  for (const [, name, value] of body.matchAll(/--([\w-]+):\s*([^;]+);/g)) {
    out[name] = value.replace(/\s+/g, ' ').trim();
  }
  assertSane(opening, out);
  return out;
}

/** Fail loudly if anything that is not a plain token slipped through. */
function assertSane(where, tokens) {
  for (const [name, value] of Object.entries(tokens)) {
    if (!/^[\w-]+$/.test(name)) throw new Error(`${where}: bad token name --${name}`);
    if (!value || /\/\*|\*\/|--[\w-]+:/.test(value)) {
      throw new Error(`${where}: --${name} has a suspicious value: ${value}`);
    }
  }
}

/** `dark` is set up by `shadcn init`; every other @custom-variant ships with the theme. */
function readCustomVariants() {
  const out = {};
  for (const [, name, params] of CSS.matchAll(/^@custom-variant ([\w-]+) (.+);$/gm)) {
    if (name === 'dark') continue;
    // An empty object makes the shadcn CLI write a bodiless `@custom-variant name (...);`.
    out[`@custom-variant ${name} ${params}`] = {};
  }
  return out;
}

/** fumadocs tokens power the docs site only and are not part of the published theme. */
const isPublished = name => !name.startsWith('fd-') && !name.startsWith('color-fd-');

/** These animate the docs site itself, so consumers have no use for them. */
const DOCS_ONLY_KEYFRAMES = new Set(['float', 'scroll']);

/** Top-level @keyframes blocks, which components reference through --animate-* tokens. */
function readKeyframes() {
  const out = {};
  for (const m of CSS.matchAll(/^@keyframes ([\w-]+) \{\n([\s\S]*?)^\}/gm)) {
    const [, name, body] = m;
    if (DOCS_ONLY_KEYFRAMES.has(name)) continue;
    out[`@keyframes ${name}`] = Object.fromEntries(
      [...body.matchAll(/^ {2}([\w%,\s]+) \{\n([\s\S]*?)^ {2}\}/gm)].map(([, step, decls]) => [
        step.trim(),
        Object.fromEntries(
          [...decls.matchAll(/^\s*([\w-]+):\s*([^;]+);/gm)].map(([, k, v]) => [k, v.trim()]),
        ),
      ]),
    );
  }
  return out;
}

const sections = {
  theme: readBlock('@theme inline'),
  light: readBlock(':root'),
  dark: readBlock('.dark'),
};

const registry = JSON.parse(readFileSync(REGISTRY_PATH, 'utf8'));
const theme = registry.items.find(i => i.name === 'theme');
if (!theme) throw new Error('no `theme` item in registry.json');

const changes = [];
for (const [section, tokens] of Object.entries(sections)) {
  const target = theme.cssVars[section] ?? (theme.cssVars[section] = {});
  const wanted = Object.fromEntries(Object.entries(tokens).filter(([k]) => isPublished(k)));

  for (const [key, value] of Object.entries(wanted)) {
    if (!(key in target)) changes.push(`+ ${section}.${key} = ${value}`);
    else if (target[key] !== value) changes.push(`~ ${section}.${key}: ${target[key]} -> ${value}`);
  }
  for (const key of Object.keys(target)) {
    if (!(key in wanted)) changes.push(`- ${section}.${key}`);
  }

  theme.cssVars[section] = wanted;
}

// Keyframes and custom variants live outside @theme. Components that use
// --animate-* tokens or a variant like mobile: break for consumers if these
// drift out of the published theme.
const extraCss = { ...readCustomVariants(), ...readKeyframes() };
const currentCss = theme.css ?? {};
for (const [key, value] of Object.entries(extraCss)) {
  if (!(key in currentCss)) changes.push(`+ css.${key}`);
  else if (JSON.stringify(currentCss[key]) !== JSON.stringify(value)) changes.push(`~ css.${key}`);
}
for (const key of Object.keys(currentCss)) {
  if (!(key in extraCss)) changes.push(`- css.${key}`);
}
theme.css = extraCss;

if (changes.length === 0) {
  console.log('registry.json theme tokens already match app/globals.css');
  process.exit(0);
}

for (const c of changes) console.log(c);

if (CHECK) {
  console.error(`\n${changes.length} token(s) out of sync. Run: npm run theme:sync`);
  process.exit(1);
}

// Keep non-ASCII characters (×, —) as \u escapes, as the hand-written file has
// them, so a sync does not churn unrelated descriptions.
const json = JSON.stringify(registry, null, 2).replace(
  /[\u007f-\uffff]/g,
  c => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`,
);
writeFileSync(REGISTRY_PATH, `${json}\n`);
console.log(`\nsynced ${changes.length} token(s) into registry.json`);
