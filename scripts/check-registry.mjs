/**
 * Catches registry items that would not compile once installed with `shadcn add`:
 *
 * 1. Every `@/components/ui/<name>` or `@/components/blocks/<name>` import in an item's files must be listed in
 *    that item's `registryDependencies`, or the CLI writes a file whose import
 *    does not resolve in a fresh project.
 * 2. Every `code` snippet in `registry/index.ts` must import (or declare) each
 *    `<Component>` it renders, so the docs never show code that fails to build.
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(resolve(ROOT, p), 'utf8');

const REGISTRY_URL = 'https://indiacn.in/r';
const registry = JSON.parse(read('registry.json'));
const problems = [];

/* ---------- 1. imports ⊆ registryDependencies ---------- */

/** `https://indiacn.in/r/button.json`, `@indiacn/button` and `button` all name `button`. */
function depName(dep) {
  const url = dep.match(/\/r\/([\w-]+)\.json$/);
  if (url) return url[1];
  return dep.replace(/^@[\w-]+\//, '');
}

let itemsChecked = 0;
for (const item of registry.items) {
  if (!item.files?.length) continue;
  itemsChecked += 1;
  const deps = new Set((item.registryDependencies ?? []).map(depName));
  for (const file of item.files) {
    const source = read(file.path);
    for (const [, dir, name] of source.matchAll(
      /from\s+['"]@\/components\/(ui|blocks)\/([\w-]+)['"]/g,
    )) {
      if (name === item.name || deps.has(name)) continue;
      problems.push(
        `${item.name}: ${file.path} imports @/components/${dir}/${name} but registryDependencies ` +
          `has no ${REGISTRY_URL}/${name}.json`,
      );
    }
  }
}

/* ---------- 2. snippets import what they render ---------- */

/** Identifiers a snippet brings into scope: imports plus its own declarations. */
function declaredNames(code) {
  const names = new Set();
  for (const [, clause] of code.matchAll(/import\s+([\s\S]*?)\s+from\s+['"][^'"]+['"]/g)) {
    const named = clause.match(/\{([\s\S]*)\}/);
    if (named) {
      for (const part of named[1].split(',')) {
        const local = part
          .trim()
          .replace(/^type\s+/, '')
          .split(/\s+as\s+/)
          .pop();
        if (local) names.add(local.trim());
      }
    }
    const rest = clause.replace(/\{[\s\S]*\}/, '').replace(/,/g, ' ');
    const star = rest.match(/\*\s+as\s+(\w+)/);
    if (star) names.add(star[1]);
    else for (const word of rest.split(/\s+/).filter(Boolean)) names.add(word);
  }
  for (const [, name] of code.matchAll(/\b(?:function|const|let|class)\s+([A-Z]\w*)/g)) {
    names.add(name);
  }
  return names;
}

const index = read('registry/index.ts');
let snippetsChecked = 0;
for (const block of index.matchAll(/code:\s*`((?:\\[\s\S]|[^`\\])*)`/g)) {
  const [, code] = block;
  // The entry's name is the last `name:` before its snippet.
  const before = [...index.slice(0, block.index).matchAll(/name:\s*'([^']+)'/g)];
  const entry = before.at(-1)?.[1] ?? '?';
  snippetsChecked += 1;
  const declared = declaredNames(code);
  const rendered = new Set([...code.matchAll(/(?<![\w.$])<([A-Z]\w*)/g)].map(m => m[1]));
  for (const component of rendered) {
    if (!declared.has(component)) {
      problems.push(`snippet "${entry}": renders <${component}> but never imports it`);
    }
  }
}

if (problems.length > 0) {
  for (const p of problems) console.error(`FAIL  ${p}`);
  console.error(`\n${problems.length} registry problem(s).`);
  process.exit(1);
}
console.log(
  `${itemsChecked} registry items list every component they import; ` +
    `${snippetsChecked} snippets import every component they render.`,
);
