/**
 * Writes the `files`, `dependencies` and `registryDependencies` of every block in registry.json
 * from its folder in components/blocks and the imports in it. `--check` only compares.
 *
 * - `page.tsx` installs to `app/<block>/page.tsx`; every other file keeps its path.
 * - A block that uses another block without a page, such as `portal-shell`, depends on it.
 * - A block that uses a part of a block with a page lists the files it needs, because depending
 *   on that block would also add its page, with sample data, to the project.
 */

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const REGISTRY_PATH = resolve(ROOT, 'registry.json');
const BLOCKS = 'components/blocks';
const CHECK = process.argv.includes('--check');
/** Every project that uses the registry has these already. */
const PROVIDED = new Set(['react', 'react-dom', 'next']);

const read = path => readFileSync(resolve(ROOT, path), 'utf8');
const urlOf = name => `https://indiacn.in/r/${name}.json`;
const hasPage = block => existsSync(resolve(ROOT, BLOCKS, block, 'page.tsx'));

/** The path of an extensionless `@/components/blocks/...` import. */
function resolveImport(path) {
  const found = [`${path}.tsx`, `${path}.ts`].find(file => existsSync(resolve(ROOT, file)));
  if (!found) throw new Error(`cannot find ${path}`);
  return found;
}

/** Registry type of a file, which decides where the shadcn CLI files it. */
function typeOf(path) {
  const file = path.split('/').at(-1);
  if (file === 'page.tsx') return 'registry:page';
  if (/^use-.*\.ts$/.test(file)) return 'registry:hook';
  return file.endsWith('.tsx') ? 'registry:component' : 'registry:lib';
}

/** Files and dependencies of one block. */
function describeBlock(name) {
  const files = readdirSync(resolve(ROOT, BLOCKS, name))
    .filter(file => /\.tsx?$/.test(file))
    .map(file => `${BLOCKS}/${name}/${file}`);
  const dependencies = new Set();
  const registryDependencies = new Set();

  // `files` grows while it is walked, so parts of other blocks are followed too.
  for (const file of files) {
    for (const [, source] of read(file).matchAll(/(?:from|import)\s+['"]([^'"]+)['"]/g)) {
      const [, kind, owner] = source.match(/^@\/components\/(ui|blocks)\/([\w-]+)/) ?? [];
      if (kind === 'ui' || (kind && owner !== name && !hasPage(owner))) {
        registryDependencies.add(urlOf(owner));
      } else if (kind) {
        const path = resolveImport(source.slice(2));
        if (!files.includes(path)) files.push(path);
      } else if (!source.startsWith('@/')) {
        const parts = source.split('/');
        const pkg = source.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
        if (!PROVIDED.has(pkg)) dependencies.add(pkg);
      }
    }
  }

  return {
    dependencies: [...dependencies].sort(),
    registryDependencies: [urlOf('theme'), ...[...registryDependencies].sort()],
    files: files
      .sort((a, b) => b.endsWith('/page.tsx') - a.endsWith('/page.tsx') || a.localeCompare(b))
      .map(path => ({
        path,
        type: typeOf(path),
        target: path.endsWith('/page.tsx') ? `app/${name}/page.tsx` : path,
      })),
  };
}

const before = readFileSync(REGISTRY_PATH, 'utf8');
const registry = JSON.parse(before);
const folders = readdirSync(resolve(ROOT, BLOCKS)).filter(name => !name.startsWith('_'));
const listed = registry.items.filter(({ type }) => type === 'registry:block');
const missing = folders.filter(name => !listed.some(item => item.name === name));
if (missing.length > 0) throw new Error(`not in registry.json: ${missing.join(', ')}`);

for (const item of listed) {
  const { dependencies, ...rest } = describeBlock(item.name);
  delete item.dependencies;
  Object.assign(item, dependencies.length > 0 && { dependencies }, rest);
}

if (JSON.stringify(registry) === JSON.stringify(JSON.parse(before))) {
  console.log(`registry.json lists the files of all ${listed.length} blocks.`);
} else if (CHECK) {
  console.error('registry.json is out of date with components/blocks. Run `npm run blocks:sync`.');
  process.exit(1);
} else {
  writeFileSync(REGISTRY_PATH, `${JSON.stringify(registry, null, 2)}\n`);
  console.log(`Updated the blocks in registry.json (${listed.length}).`);
}
