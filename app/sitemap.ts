import { SITE_URL } from '@/constants';
import { getDocEntries } from '@/utils/seo/docs';

import type { MetadataRoute } from 'next';

/*
 * `lastModified` used to be the build clock, which told crawlers that all 60
 * URLs changed on every deploy — a signal worth nothing. These dates come from
 * the committed git snapshot, so a page's entry moves only when the page does.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const entries = getDocEntries();
  const latest = entries.reduce(
    (newest, entry) => (entry.modifiedTime > newest ? entry.modifiedTime : newest),
    entries[0]?.modifiedTime ?? new Date().toISOString(),
  );

  return [
    {
      url: SITE_URL,
      lastModified: new Date(latest),
      changeFrequency: 'weekly',
      priority: 1,
      images: [`${SITE_URL}/opengraph-image`],
    },
    ...entries.map(entry => ({
      url: entry.url,
      lastModified: new Date(entry.modifiedTime),
      changeFrequency: 'monthly' as const,
      priority: entry.slugs.length ? 0.8 : 0.9,
      images: [entry.ogImageUrl],
    })),
  ];
}
