import { defineDocs, defineConfig } from 'fumadocs-mdx/config';

export const docs = defineDocs({
  dir: 'content/docs',
});

export const blocks = defineDocs({
  dir: 'content/blocks',
});

export default defineConfig();
