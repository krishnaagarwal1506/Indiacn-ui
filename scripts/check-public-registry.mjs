/**
 * Fails if `public/r` is out of date with `registry.json` or the source files
 * it embeds.
 *
 * `npx shadcn add https://indiacn.in/r/<name>.json` installs from the
 * committed JSON files under `public/r/`. This script checks, without
 * modifying the working tree or hitting the network, that:
 *
 * 1. `public/r/registry.json` matches the root `registry.json`.
 * 2. Every item in `registry.json` has a `public/r/<name>.json` whose metadata
 *    matches `registry.json` and whose embedded `files[].content` matches the
 *    current source files on disk (including after formatting).
 * 3. No stale `.json` files remain in `public/r/` that are not in
 *    `registry.json`.
 */

import { existsSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** Normalize CRLF so Windows checkouts compare cleanly against LF registry JSON. */
function normalizeNewlines(text) {
  return text.replace(/\r\n/g, '\n');
}

/**
 * Parse a JSON file, returning `{ ok: true, value }` or `{ ok: false, error }`.
 *
 * @param {string} filePath
 * @returns {{ ok: true; value: unknown } | { ok: false; error: string }}
 */
function readJsonFile(filePath) {
  try {
    return { ok: true, value: JSON.parse(readFileSync(filePath, 'utf8')) };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { ok: false, error: message };
  }
}

/**
 * Compare one item in `registry.json` against its built `public/r/<name>.json`.
 *
 * @param {string} root
 * @param {Record<string, unknown>} item
 * @param {string[]} problems
 * @returns {number} Number of source files checked for this item.
 */
function checkRegistryItem(root, item, problems) {
  const name = item.name;
  const relOut = `public/r/${name}.json`;
  const outPath = resolve(root, relOut);

  if (!existsSync(outPath)) {
    problems.push(`${relOut}: missing`);
    return 0;
  }

  const parsed = readJsonFile(outPath);
  if (!parsed.ok) {
    problems.push(`${relOut}: invalid JSON (${parsed.error})`);
    return 0;
  }
  if (!parsed.value || typeof parsed.value !== 'object' || Array.isArray(parsed.value)) {
    problems.push(`${relOut}: expected a JSON object`);
    return 0;
  }

  /** @type {Record<string, unknown>} */
  const published = /** @type {Record<string, unknown>} */ (parsed.value);

  // Compare metadata fields (shadcn build adds `$schema` and embeds `files[].content`).
  const keys = new Set([...Object.keys(item), ...Object.keys(published)]);
  for (const key of keys) {
    if (key === 'files') continue;
    if (key === '$schema' && !Object.hasOwn(item, '$schema')) continue;
    if (!isDeepStrictEqual(item[key], published[key])) {
      problems.push(`${relOut}: "${key}" differs from registry.json`);
    }
  }

  const expectedFiles = item.files;
  const actualFiles = published.files;

  if (expectedFiles === undefined && actualFiles === undefined) {
    return 0;
  }
  if (!Array.isArray(expectedFiles) || !Array.isArray(actualFiles)) {
    problems.push(`${relOut}: "files" differs from registry.json`);
    return 0;
  }
  if (expectedFiles.length !== actualFiles.length) {
    problems.push(
      `${relOut}: lists ${actualFiles.length} file(s), expected ${expectedFiles.length} from registry.json`,
    );
    return 0;
  }

  let filesChecked = 0;
  for (let i = 0; i < expectedFiles.length; i += 1) {
    const expectedFile = expectedFiles[i];
    const actualFile = actualFiles[i];

    if (
      !expectedFile ||
      typeof expectedFile !== 'object' ||
      !actualFile ||
      typeof actualFile !== 'object'
    ) {
      problems.push(`${relOut}: files[${i}] is malformed`);
      continue;
    }

    const fileKeys = new Set([...Object.keys(expectedFile), ...Object.keys(actualFile)]);
    for (const key of fileKeys) {
      if (key === 'content') continue;
      if (!isDeepStrictEqual(expectedFile[key], actualFile[key])) {
        problems.push(
          `${relOut}: files[${i}].${key} (${expectedFile.path ?? i}) differs from registry.json`,
        );
      }
    }

    if (typeof expectedFile.path !== 'string') {
      problems.push(`${relOut}: files[${i}] has no path in registry.json`);
      continue;
    }

    const sourcePath = resolve(root, expectedFile.path);
    if (!existsSync(sourcePath)) {
      problems.push(`${relOut}: source file ${expectedFile.path} does not exist`);
      continue;
    }

    filesChecked += 1;
    if (typeof actualFile.content !== 'string') {
      problems.push(`${relOut}: ${expectedFile.path} is missing embedded content`);
      continue;
    }

    const sourceContent = normalizeNewlines(readFileSync(sourcePath, 'utf8'));
    const publishedContent = normalizeNewlines(actualFile.content);
    if (sourceContent !== publishedContent) {
      problems.push(`${relOut}: ${expectedFile.path} differs from source`);
    }
  }

  return filesChecked;
}

/**
 * Verify that `public/r/` matches `registry.json` and all referenced source files.
 *
 * @param {string} [root]
 * @returns {{ itemsChecked: number; filesChecked: number; problems: string[] }}
 */
export function checkPublicRegistry(root = ROOT) {
  /** @type {string[]} */
  const problems = [];
  const registryPath = resolve(root, 'registry.json');

  if (!existsSync(registryPath)) {
    return { itemsChecked: 0, filesChecked: 0, problems: ['registry.json: missing'] };
  }

  const parsedRegistry = readJsonFile(registryPath);
  if (!parsedRegistry.ok) {
    return {
      itemsChecked: 0,
      filesChecked: 0,
      problems: [`registry.json: invalid JSON (${parsedRegistry.error})`],
    };
  }

  /** @type {Record<string, unknown>} */
  const registry = /** @type {Record<string, unknown>} */ (parsedRegistry.value);
  if (!registry || typeof registry !== 'object' || !Array.isArray(registry.items)) {
    return {
      itemsChecked: 0,
      filesChecked: 0,
      problems: ['registry.json: expected an object with an "items" array'],
    };
  }

  const publicDir = resolve(root, 'public/r');
  if (!existsSync(publicDir)) {
    return { itemsChecked: 0, filesChecked: 0, problems: ['public/r: directory is missing'] };
  }

  const publishedIndexPath = resolve(publicDir, 'registry.json');
  if (!existsSync(publishedIndexPath)) {
    problems.push('public/r/registry.json: missing');
  } else {
    const parsedIndex = readJsonFile(publishedIndexPath);
    if (!parsedIndex.ok) {
      problems.push(`public/r/registry.json: invalid JSON (${parsedIndex.error})`);
    } else if (!isDeepStrictEqual(parsedIndex.value, registry)) {
      problems.push('public/r/registry.json: differs from registry.json');
    }
  }

  const expectedFiles = new Set(['registry.json']);
  let itemsChecked = 0;
  let filesChecked = 0;

  for (const item of registry.items) {
    if (!item || typeof item !== 'object' || typeof item.name !== 'string' || !item.name) {
      problems.push('registry.json: contains an item without a valid "name"');
      continue;
    }
    if (item.name === 'registry') {
      problems.push('registry.json: item name "registry" collides with public/r/registry.json');
      continue;
    }
    const fileName = `${item.name}.json`;
    if (expectedFiles.has(fileName)) {
      problems.push(`registry.json: duplicate item name "${item.name}"`);
      continue;
    }
    expectedFiles.add(fileName);
    itemsChecked += 1;
    filesChecked += checkRegistryItem(root, item, problems);
  }

  for (const entry of readdirSync(publicDir, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.json')) continue;
    if (!expectedFiles.has(entry.name)) {
      problems.push(`public/r/${entry.name}: not listed in registry.json`);
    }
  }

  return { itemsChecked, filesChecked, problems };
}

/**
 * Format the failure summary shown when `public/r` is out of sync.
 *
 * @param {string[]} problems
 * @returns {string}
 */
export function formatFailureMessage(problems) {
  const details = problems.map(problem => `FAIL  ${problem}`).join('\n');
  return `${details}\n\n${problems.length} problem(s) in public/r. Run: npm run registry:build`;
}

/** True when this script was invoked directly from the command line. */
function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  }
}

if (isMainModule()) {
  const { itemsChecked, filesChecked, problems } = checkPublicRegistry();
  if (problems.length > 0) {
    console.error(formatFailureMessage(problems));
    process.exit(1);
  }
  console.log(
    `${itemsChecked} published registry items (${filesChecked} files) and ` +
      'public/r/registry.json match their sources.',
  );
}
