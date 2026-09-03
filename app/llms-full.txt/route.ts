import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/constants';
import { getDocEntries, readDocSource } from '@/utils/seo/docs';
import { mdxToMarkdown } from '@/utils/seo/markdown';

export const dynamic = 'force-static';

/**
 * Every doc page inlined into one file.
 *
 * The corpus is around 140 KB of MDX, so an assistant can ingest the entire
 * library in a single fetch instead of deciding which of 59 pages to crawl.
 */
export function GET(): Response {
  const entries = getDocEntries();

  const sections = entries.map((entry) => {
    const markdown = mdxToMarkdown(readDocSource(entry));

    return [
      `# ${entry.title}`,
      '',
      `Source: ${entry.url}`,
      entry.description ? `\n${entry.description}` : '',
      '',
      markdown,
      '',
    ].join('\n');
  });

  const body = [
    `# ${SITE_NAME}`,
    '',
    `> ${SITE_DESCRIPTION}`,
    '',
    `Complete documentation, generated from ${SITE_URL}. The index of individual`,
    `pages is at ${SITE_URL}/llms.txt.`,
    '',
    '---',
    '',
    sections.join('\n---\n\n'),
  ].join('\n');

  return new Response(`${body}\n`, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
