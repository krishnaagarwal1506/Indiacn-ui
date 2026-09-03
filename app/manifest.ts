import { SITE_DESCRIPTION, SITE_NAME } from '@/constants';

import type { MetadataRoute } from 'next';

//eslint-disable-next-line
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: 'IndiaCN',
    description: SITE_DESCRIPTION,
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#0f172a',
    lang: 'en-IN',
    dir: 'ltr',
    categories: ['developer tools', 'design system', 'documentation'],
    // Install prompts on Android and the PWA listing need raster icons at known
    // sizes; an SVG alone is silently skipped by some of them.
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
