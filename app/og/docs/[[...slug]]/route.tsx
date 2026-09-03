import { ImageResponse } from 'next/og';

import { SITE_DESCRIPTION } from '@/constants';
import { getDocEntry } from '@/utils/seo/docs';
import { OG_SIZE, OgCard } from '@/utils/seo/og-card';
import { source } from '@/utils/source';

/*
 * A distinct Open Graph card per docs page, so sharing /docs/button previews
 * the Button page rather than the generic site card all 59 pages used to share.
 *
 * This is a route handler rather than a colocated `opengraph-image` file
 * because the docs route is an optional catch-all, which Next does not allow to
 * have child segments. `generateMetadata` names this URL directly.
 */
export const dynamic = 'force-static';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug?: string[] }> },
): Promise<Response> {
  const { slug } = await params;
  const entry = getDocEntry(slug);

  return new ImageResponse(
    (
      <OgCard
        eyebrow={entry?.slugs.length ? 'Component documentation' : 'Documentation'}
        title={entry?.title ?? 'Documentation'}
        description={entry?.description || SITE_DESCRIPTION}
      />
    ),
    OG_SIZE,
  );
}

export function generateStaticParams(): { slug?: string[] }[] {
  return source.generateParams();
}
