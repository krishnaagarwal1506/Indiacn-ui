import { SITE_URL } from '@/constants';

import type { MetadataRoute } from 'next';

/**
 * Block previews (/view) and registry files (/r) are kept out of search with
 * noindex, not here: a crawler that may not open a page never sees its noindex.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: '/api/' }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
