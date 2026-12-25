import { createSearchAPI } from 'fumadocs-core/search/server';

import { blockSource, source } from '@/utils/source';

export const { GET } = createSearchAPI('advanced', {
  // https://docs.orama.com/docs/orama-js/supported-languages
  language: 'english',
  indexes: [...source.getPages(), ...blockSource.getPages()].map(({ url, data }) => ({
    id: url,
    url,
    title: data.title,
    description: data.description,
    structuredData: data.structuredData,
  })),
});
