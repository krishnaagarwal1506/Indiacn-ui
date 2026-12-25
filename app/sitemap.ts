import { SITE_URL } from '@/constants';
import { blockSource, getLastModified, source } from '@/utils/source';

import type { MetadataRoute } from 'next';

/** Google ignores `priority` and `changefreq`, and trusts `lastmod` only when it is accurate. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [...source.getPages(), ...blockSource.getPages()];

  return [
    { url: SITE_URL },
    ...pages.map(({ url, data }) => ({
      url: `${SITE_URL}${url}`,
      lastModified: getLastModified(data),
    })),
  ];
}
