import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { SITE_URL } from '@/constants';
import docDates from '@/constants/doc-dates.json';
import { source } from '@/utils/source';

const CONTENT_DIR = join(process.cwd(), 'content/docs');

type TDocDate = { created: string; modified: string };

/** Every doc page, resolved once and shared by the sitemap, GEO routes and page metadata. */
export type TDocEntry = {
  /** Route segments after `/docs`, empty for the index page. */
  slugs: string[];
  /** Site-relative path, e.g. `/docs/button`. */
  path: string;
  /** Absolute canonical URL. */
  url: string;
  /** Absolute URL of the plain-markdown representation. */
  markdownUrl: string;
  /** Absolute URL of this page's generated Open Graph card. */
  ogImageUrl: string;
  title: string;
  description: string;
  publishedTime: string;
  modifiedTime: string;
  /** Absolute path of the source MDX, for the routes that inline page content. */
  sourcePath: string;
};

/*
 * Dates come from a snapshot committed by `npm run seo:dates` rather than from
 * git at build time: Vercel shallow-clones, so a build-time `git log` returns
 * nothing for older files and silently degrades to the build clock.
 */
/** Root-level function "datesFor" should have a JSDoc comment */
const datesFor = (filePath: string): TDocDate => {
  const key = filePath.replace(/^\.?\//, '').replace(/^docs\//, '');
  const known = (docDates as Record<string, TDocDate>)[key];
  if (known) return known;

  // A page added without re-running the script still needs a valid date; the
  // `--check` mode is what stops that reaching production.
  const now = new Date().toISOString();
  return { created: now, modified: now };
};

/** Root-level function "toEntry" should have a JSDoc comment */
const toEntry = (page: ReturnType<typeof source.getPages>[number]): TDocEntry => {
  const dates = datesFor(page.path);
  const slugs = page.slugs ?? [];

  return {
    slugs,
    path: page.url,
    url: `${SITE_URL}${page.url}`,
    markdownUrl: `${SITE_URL}${page.url}.md`,
    ogImageUrl: `${SITE_URL}/og${page.url}`,
    title: page.data.title ?? 'Untitled',
    description: page.data.description ?? '',
    publishedTime: dates.created,
    modifiedTime: dates.modified,
    sourcePath: page.absolutePath ?? join(CONTENT_DIR, page.path),
  };
};

/** All doc pages, index first, then alphabetically — the order the GEO routes list them in. */
export const getDocEntries = (): TDocEntry[] =>
  source
    .getPages()
    .map(toEntry)
    .sort((a, b) => {
      if (a.slugs.length === 0) return -1;
      if (b.slugs.length === 0) return 1;
      return a.path.localeCompare(b.path);
    });

/** Root-level function "getDocEntry" should have a JSDoc comment */
export const getDocEntry = (slugs: string[] | undefined): TDocEntry | undefined => {
  const page = source.getPage(slugs);
  return page ? toEntry(page) : undefined;
};

/** Raw MDX for a page, used by the routes that serve or inline page content. */
export const readDocSource = (entry: TDocEntry): string => readFileSync(entry.sourcePath, 'utf8');
