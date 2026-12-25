import { loader } from 'fumadocs-core/source';
import { blocks, docs } from 'fumadocs-mdx:collections/server';

export const source = loader({
  baseUrl: '/docs',
  source: docs.toFumadocsSource(),
});

/** Block pages, a section of their own next to the component docs. */
export const blockSource = loader({
  baseUrl: '/blocks',
  source: blocks.toFumadocsSource(),
});
