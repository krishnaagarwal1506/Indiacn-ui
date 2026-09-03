#!/usr/bin/env node
/**
 * Snapshots the git history of every doc into `constants/doc-dates.json`.
 *
 * `lastModified` needs a source of truth that survives the build environment.
 * Reading git at build time does not qualify: Vercel shallow-clones, so
 * `git log` returns nothing for older files in production and the code falls
 * back to the build clock — which is the bug this replaces. A committed
 * snapshot is deterministic at any clone depth and shows up in review.
 *
 *   node scripts/sync-doc-dates.mjs           # write the snapshot
 *   node scripts/sync-doc-dates.mjs --check   # fail if it is stale
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const CONTENT_DIR = join(ROOT, 'content/docs');
const OUTPUT = join(ROOT, 'constants/doc-dates.json');

/** Walks the content tree, returning every MDX file as a path relative to it. */
const collectMdxFiles = async (dir) => {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) return collectMdxFiles(full);
      return entry.name.endsWith('.mdx') ? [relative(CONTENT_DIR, full)] : [];
    }),
  );
  return files.flat();
};

/**
 * `--follow` keeps a page's history across renames, so correcting a misspelled
 * filename does not reset the page to "published today".
 */
const gitDates = (file) => {
  const absolute = join(CONTENT_DIR, file);
  const log = execFileSync('git', ['log', '--follow', '--format=%aI', '--', absolute], {
    cwd: ROOT,
    encoding: 'utf8',
  })
    .split('\n')
    .filter(Boolean);

  // git logs newest first; an untracked file has no history at all.
  return log.length ? { created: log.at(-1), modified: log[0] } : null;
};

const main = async () => {
  const files = (await collectMdxFiles(CONTENT_DIR)).sort();
  const fallback = new Date().toISOString();

  const snapshot = Object.fromEntries(
    files.map((file) => {
      const dates = gitDates(file);
      return [file, dates ?? { created: fallback, modified: fallback }];
    }),
  );

  const serialized = `${JSON.stringify(snapshot, null, 2)}\n`;

  if (process.argv.includes('--check')) {
    let current = '';
    try {
      current = readFileSync(OUTPUT, 'utf8');
    } catch {
      console.error('doc-dates.json is missing. Run `npm run seo:dates`.');
      process.exit(1);
    }

    // Untracked files get a fresh timestamp every run, so comparing raw text
    // would fail spuriously. Only the tracked set has to agree.
    const parsed = JSON.parse(current);
    const stale = files.filter((file) => {
      const dates = gitDates(file);
      return dates && JSON.stringify(parsed[file]) !== JSON.stringify(dates);
    });
    const missing = files.filter((file) => !(file in parsed));
    const removed = Object.keys(parsed).filter((file) => !files.includes(file));

    if (stale.length || missing.length || removed.length) {
      console.error('doc-dates.json is out of date. Run `npm run seo:dates`.');
      for (const file of stale) console.error(`  changed: ${file}`);
      for (const file of missing) console.error(`  missing: ${file}`);
      for (const file of removed) console.error(`  removed: ${file}`);
      process.exit(1);
    }

    console.log(`doc-dates.json is current (${files.length} pages).`);
    return;
  }

  writeFileSync(OUTPUT, serialized);
  console.log(`Wrote ${files.length} page dates to constants/doc-dates.json`);
};

await main();
