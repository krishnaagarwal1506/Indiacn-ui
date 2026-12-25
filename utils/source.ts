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

/** When a page last changed in git. Unset when the build has no full history. */
export function getLastModified(data: object): Date | undefined {
  return 'lastModified' in data && data.lastModified instanceof Date
    ? data.lastModified
    : undefined;
}
