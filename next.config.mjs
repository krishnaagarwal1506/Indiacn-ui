import { createMDX } from 'fumadocs-mdx/next';

/** @type {import('next').NextConfig} */

const withMDX = createMDX({
  // configPath: 'source.config.ts',
});

const nextConfig = {
  reactStrictMode: true,
  turbopack: {
    rules: {
      '*.svg': {
        loaders: ['@svgr/webpack'],
        as: '*.js',
      },
    },
  },
  // Components renamed in UX4G 3.4. Temporary (307) rather than permanent, so
  // `npx shadcn add <old>.json` follows them and they can be dropped later.
  async redirects() {
    return [
      // Blocks moved out of the docs into a section of their own.
      { source: '/docs/blocks/:path*', destination: '/blocks/:path*', permanent: false },
      // Indicator became the 3.4 Badge (the old text-label Badge is now Tag).
      { source: '/docs/indicator', destination: '/docs/badge', permanent: false },
      { source: '/r/indicator.json', destination: '/r/badge.json', permanent: false },
      // Offcanvas became the 3.4 Drawer.
      { source: '/docs/offcanvas', destination: '/docs/drawer', permanent: false },
      { source: '/r/offcanvas.json', destination: '/r/drawer.json', permanent: false },
      // Switch became the 3.4 Toggle.
      { source: '/docs/switch', destination: '/docs/toggle', permanent: false },
      { source: '/r/switch.json', destination: '/r/toggle.json', permanent: false },
      // Separator became the 3.4 Divider.
      { source: '/docs/separator', destination: '/docs/divider', permanent: false },
      { source: '/r/separator.json', destination: '/r/divider.json', permanent: false },
      // Toast folded into the 3.4 Alert (type='toast', ToastProvider, useToast).
      { source: '/docs/toast', destination: '/docs/alert#toast', permanent: false },
      { source: '/r/toast.json', destination: '/r/alert.json', permanent: false },
      // ListGroup became the 3.4 List.
      { source: '/docs/list-group', destination: '/docs/list', permanent: false },
      { source: '/r/list-group.json', destination: '/r/list.json', permanent: false },
    ];
  },
  // Serve the shadcn registry JSON files cross-origin so `npx shadcn add`
  // can fetch them from any consumer machine.
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      // The block pages show these full-page previews in an iframe on the same site.
      {
        source: '/view/:path*',
        headers: [{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }],
      },
      {
        source: '/r/:path*.json',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET, OPTIONS' },
          { key: 'Content-Type', value: 'application/json; charset=utf-8' },
          { key: 'Cache-Control', value: 'public, max-age=300, must-revalidate' },
        ],
      },
      {
        source: '/registry.json',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET, OPTIONS' },
          { key: 'Content-Type', value: 'application/json; charset=utf-8' },
        ],
      },
    ];
  },
};

export default withMDX(nextConfig);
