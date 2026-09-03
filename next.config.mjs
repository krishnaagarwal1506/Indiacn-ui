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
  // `/docs/<slug>.md` serves the plain-markdown twin of a docs page for LLM
  // crawlers. The handler lives under /api so it does not collide with the
  // page route, but the public address stays under /docs, where robots.txt
  // allows it.
  async rewrites() {
    return [
      { source: '/docs.md', destination: '/api/content' },
      { source: '/docs/:slug*.md', destination: '/api/content/:slug*' },
    ];
  },

  // The page was published at the misspelled /docs/typograpy. A permanent
  // redirect keeps existing links and index entries working.
  async redirects() {
    return [{ source: '/docs/typograpy', destination: '/docs/typography', permanent: true }];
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
