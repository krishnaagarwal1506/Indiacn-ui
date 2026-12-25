import { SITE_URL } from '@/constants';
import { blockSource, source } from '@/utils/source';

import type { MetadataRoute } from 'next';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  const pages = [...source.getPages(), ...blockSource.getPages()];

  const docsRoutes = pages.map(({ url, slugs }) => ({
    url: `${SITE_URL}${url}`,
    lastModified,
    changeFrequency: 'weekly' as const,
    priority: slugs.length ? 0.8 : 0.9,
  }));

  return [
    {
      url: SITE_URL,
      lastModified,
      changeFrequency: 'weekly',
      priority: 1,
    },
    ...docsRoutes,
  ];
}
