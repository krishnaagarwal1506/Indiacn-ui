import { GITHUB_URL, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/constants';
import { getDocEntries } from '@/utils/seo/docs';

/* Content comes from the filesystem, so the file is built once rather than per request. */
export const dynamic = 'force-static';

/**
 * The llmstxt.org index: one place an assistant can read to learn what this
 * site is and which page answers which question, without crawling 59 pages of
 * rendered HTML first.
 */
export function GET(): Response {
  const entries = getDocEntries();

  const body = [
    `# ${SITE_NAME}`,
    '',
    `> ${SITE_DESCRIPTION}`,
    '',
    'IndiaCN UI is a shadcn-compatible React component registry for Indian',
    'government and public-service applications. Components follow UX4G 2.0',
    'guidance and WCAG 2.1 AA, and are installed by copying source into your',
    'project rather than by adding a runtime dependency.',
    '',
    '## Install',
    '',
    '```bash',
    'npx shadcn@latest init',
    `npx shadcn@latest add ${SITE_URL}/r/theme.json`,
    `npx shadcn@latest add ${SITE_URL}/r/button.json`,
    '```',
    '',
    '## Docs',
    '',
    ...entries.map((page) => `- [${page.title}](${page.markdownUrl}): ${page.description}`),
    '',
    '## Optional',
    '',
    `- [Full documentation, single file](${SITE_URL}/llms-full.txt): every page above, inlined.`,
    `- [Source repository](${GITHUB_URL}): issues, contribution guide and license.`,
    `- [Component registry index](${SITE_URL}/registry.json): machine-readable registry manifest.`,
    '',
  ].join('\n');

  return new Response(`${body}\n`, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
