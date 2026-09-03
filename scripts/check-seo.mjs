#!/usr/bin/env node
/**
 * Asserts the SEO and GEO surface against a running server.
 *
 * The failures worth catching here are silent ones: a page that drops out of
 * the sitemap, a description that goes missing, a markdown twin that 404s after
 * a route change. None of them break the build, and none are visible on the
 * site itself.
 *
 *   npm run build && npm start &
 *   npm run check:seo -- --base http://localhost:3000
 */
import { readdir } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const CONTENT_DIR = join(ROOT, 'content/docs');

const baseFlag = process.argv.indexOf('--base');
const BASE = (baseFlag === -1 ? 'http://localhost:3000' : process.argv[baseFlag + 1]).replace(
  /\/$/,
  '',
);

const failures = [];
const check = (ok, message) => {
  if (!ok) failures.push(message);
  return ok;
};

const collectMdxFiles = async dir => {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async entry => {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) return collectMdxFiles(full);
      return entry.name.endsWith('.mdx') ? [relative(CONTENT_DIR, full)] : [];
    }),
  );
  return files.flat();
};

/** `chart/bar.mdx` -> `/docs/chart/bar`, `index.mdx` -> `/docs`. */
const routeFor = file => {
  const slug = file.replace(/\.mdx$/, '').replace(/(^|\/)index$/, '');
  return slug ? `/docs/${slug}` : '/docs';
};

const get = async path => {
  const response = await fetch(`${BASE}${path}`, { redirect: 'manual' });
  return { status: response.status, headers: response.headers, body: await response.text() };
};

const main = async () => {
  const files = (await collectMdxFiles(CONTENT_DIR)).sort();
  const routes = files.map(routeFor);
  console.log(`Checking ${routes.length} doc routes against ${BASE}`);

  const [sitemap, llms, llmsFull, robots] = await Promise.all([
    get('/sitemap.xml'),
    get('/llms.txt'),
    get('/llms-full.txt'),
    get('/robots.txt'),
  ]);

  check(sitemap.status === 200, `sitemap.xml returned ${sitemap.status}`);
  check(llms.status === 200, `llms.txt returned ${llms.status}`);
  check(llmsFull.status === 200, `llms-full.txt returned ${llmsFull.status}`);
  check(robots.status === 200, `robots.txt returned ${robots.status}`);

  // Every deploy used to stamp today's date on every URL, which is the same as
  // publishing no date at all.
  const stamps = [...sitemap.body.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(m => m[1]);
  check(
    new Set(stamps).size > 1,
    `sitemap lastmod is identical on all ${stamps.length} entries — dates are not real`,
  );

  check(
    robots.body.includes('GPTBot') && robots.body.includes('ClaudeBot'),
    'robots.txt does not name the AI crawlers',
  );
  check(llms.body.includes('llms-full.txt'), 'llms.txt does not link llms-full.txt');

  for (const route of routes) {
    check(
      sitemap.body.includes(`<loc>https://indiacn.in${route}</loc>`),
      `${route} missing from sitemap`,
    );
    check(llms.body.includes(`${route}.md)`), `${route} missing from llms.txt`);
  }

  // Sampled rather than exhaustive: the routes are generated from one template,
  // so a representative page, a nested page and the index cover the shapes.
  const samples = ['/docs', '/docs/button', '/docs/chart/bar'];
  for (const route of samples) {
    const [html, markdown, og] = await Promise.all([
      get(route),
      get(`${route === '/docs' ? '/docs' : route}.md`),
      get(`/og${route}`),
    ]);

    check(html.status === 200, `${route} returned ${html.status}`);
    check(markdown.status === 200, `${route}.md returned ${markdown.status}`);
    check(og.status === 200, `/og${route} returned ${og.status}`);
    check(
      markdown.headers.get('content-type')?.includes('text/markdown'),
      `${route}.md is not served as text/markdown`,
    );
    check(
      markdown.headers.get('link')?.includes('rel="canonical"'),
      `${route}.md does not declare a canonical link header`,
    );
    check(
      !/<Component(Preview|Source)/.test(markdown.body),
      `${route}.md still contains unexpanded JSX tags`,
    );

    const canonicals = html.body.match(/rel="canonical"/g) ?? [];
    check(canonicals.length === 1, `${route} has ${canonicals.length} canonical tags, expected 1`);
    check(
      /<meta name="description" content="[^"]+"/.test(html.body),
      `${route} has no meta description`,
    );
    check(html.body.includes('application/ld+json'), `${route} emits no structured data`);
    check(
      !html.body.includes('2025-01-01T00:00:00.000Z'),
      `${route} still reports the hardcoded publish date`,
    );
  }

  const redirect = await get('/docs/typograpy');
  check(
    redirect.status === 308 && redirect.headers.get('location')?.endsWith('/docs/typography'),
    `/docs/typograpy returned ${redirect.status}, expected a 308 to /docs/typography`,
  );

  if (failures.length) {
    console.error(`\n${failures.length} SEO check(s) failed:`);
    for (const failure of failures) console.error(`  - ${failure}`);
    process.exit(1);
  }

  console.log(`All SEO checks passed (${routes.length} routes).`);
};

await main();
