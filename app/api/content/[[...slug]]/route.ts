import { notFound } from 'next/navigation';

import { getDocEntry, readDocSource } from '@/utils/seo/docs';
import { mdxToMarkdown } from '@/utils/seo/markdown';
import { source } from '@/utils/source';

export const dynamic = 'force-static';

/**
 * Serves a doc page as plain markdown.
 *
 * Reached at `/docs/<slug>.md` through a rewrite in `next.config.mjs`, so the
 * public URL stays under `/docs` and the `Disallow: /api/` rule does not block
 * it. Hitting this path directly still works but is disallowed to crawlers,
 * which keeps one address for the resource.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug?: string[] }> },
): Promise<Response> {
  const { slug } = await params;
  const entry = getDocEntry(slug);
  if (!entry) notFound();

  const body = [
    `# ${entry.title}`,
    '',
    entry.description,
    '',
    mdxToMarkdown(readDocSource(entry)),
    '',
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      // Names the HTML page as the canonical address for this content, so the
      // markdown twin adds a format rather than a competing URL.
      Link: `<${entry.url}>; rel="canonical"`,
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}

export function generateStaticParams(): { slug?: string[] }[] {
  return source.generateParams();
}
