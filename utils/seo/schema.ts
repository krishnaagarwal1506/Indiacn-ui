import { GITHUB_URL, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from '@/constants';

import type { TDocEntry } from '@/utils/seo/docs';

/*
 * Stable node identifiers. Emitting one `@graph` whose nodes reference each
 * other by `@id` — rather than repeating the Organization inside every block —
 * is what lets a consumer resolve "the publisher of this page" and "the author
 * of this software" to a single entity instead of three lookalikes.
 */
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const SOFTWARE_ID = `${SITE_URL}/#software`;

type TJsonLdNode = Record<string, unknown>;

/**
 * Serializes a graph for `dangerouslySetInnerHTML`.
 *
 * `JSON.stringify` will happily emit `</script>` from page-derived strings, so
 * `<` is escaped to its unicode form — the mitigation Next's JSON-LD guide
 * calls for.
 */
export const jsonLd = (nodes: TJsonLdNode[]): string =>
  JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c');

/** Site-wide entities, rendered once in the root layout. */
export const siteGraph = (): TJsonLdNode[] => [
  {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE_NAME,
    alternateName: SITE_TITLE,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    inLanguage: 'en-IN',
    publisher: { '@id': ORGANIZATION_ID },
    about: { '@id': SOFTWARE_ID },
  },
  {
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: 'IndiaCN Community',
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    sameAs: [GITHUB_URL],
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/icon.png`,
      width: 512,
      height: 512,
    },
  },
  {
    '@type': 'SoftwareSourceCode',
    '@id': SOFTWARE_ID,
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    codeRepository: GITHUB_URL,
    license: 'https://opensource.org/licenses/MIT',
    isAccessibleForFree: true,
    runtimePlatform: 'Node.js',
    author: { '@id': ORGANIZATION_ID },
    maintainer: { '@id': ORGANIZATION_ID },
    programmingLanguage: [
      { '@type': 'ComputerLanguage', name: 'TypeScript' },
      { '@type': 'ComputerLanguage', name: 'React' },
      { '@type': 'ComputerLanguage', name: 'CSS' },
    ],
  },
];

/**
 * The home page's contribution: an enumerated component list.
 *
 * An assistant asked "what components does IndiaCN ship?" otherwise has to
 * infer the answer from marketing prose. The list is derived from the doc pages
 * rather than a hand-kept array, so it cannot fall behind the library.
 */
export const homeGraph = (entries: TDocEntry[]): TJsonLdNode[] => [
  {
    '@type': 'WebPage',
    '@id': `${SITE_URL}/#webpage`,
    url: SITE_URL,
    name: SITE_TITLE,
    description: SITE_DESCRIPTION,
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': SOFTWARE_ID },
    primaryImageOfPage: `${SITE_URL}/opengraph-image`,
  },
  {
    '@type': 'ItemList',
    '@id': `${SITE_URL}/#components`,
    name: `${SITE_NAME} components`,
    numberOfItems: entries.filter(page => page.slugs.length).length,
    itemListOrder: 'https://schema.org/ItemListOrderAscending',
    itemListElement: entries
      .filter(page => page.slugs.length)
      .map((page, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: page.title,
        url: page.url,
      })),
  },
];

/** Root-level function "breadcrumb" should have a JSDoc comment */
const breadcrumb = (entry: TDocEntry): TJsonLdNode => ({
  '@type': 'BreadcrumbList',
  '@id': `${entry.url}#breadcrumb`,
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'Docs', item: `${SITE_URL}/docs` },
    ...(entry.slugs.length
      ? [{ '@type': 'ListItem', position: 3, name: entry.title, item: entry.url }]
      : []),
  ],
});

/** The docs index: a collection that names every page it contains. */
export const docsIndexGraph = (entry: TDocEntry, entries: TDocEntry[]): TJsonLdNode[] => [
  {
    '@type': 'CollectionPage',
    '@id': `${entry.url}#webpage`,
    url: entry.url,
    name: entry.title,
    description: entry.description,
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': SOFTWARE_ID },
    inLanguage: 'en-IN',
    dateModified: entry.modifiedTime,
    breadcrumb: { '@id': `${entry.url}#breadcrumb` },
    hasPart: entries
      .filter(page => page.slugs.length)
      .map(page => ({ '@id': `${page.url}#article` })),
  },
  {
    '@type': 'ItemList',
    '@id': `${entry.url}#pages`,
    numberOfItems: entries.length - 1,
    itemListElement: entries
      .filter(page => page.slugs.length)
      .map((page, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: page.title,
        url: page.url,
      })),
  },
  breadcrumb(entry),
];

/** A single component page: the article, plus the component it documents. */
export const docPageGraph = (entry: TDocEntry): TJsonLdNode[] => [
  {
    '@type': 'TechArticle',
    '@id': `${entry.url}#article`,
    url: entry.url,
    headline: entry.title,
    name: entry.title,
    description: entry.description,
    inLanguage: 'en-IN',
    datePublished: entry.publishedTime,
    dateModified: entry.modifiedTime,
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': SOFTWARE_ID },
    author: { '@id': ORGANIZATION_ID },
    publisher: { '@id': ORGANIZATION_ID },
    breadcrumb: { '@id': `${entry.url}#breadcrumb` },
    image: entry.ogImageUrl,
    // Points a reader (or a crawler that prefers plain text) at the markdown
    // representation of this same page.
    encoding: {
      '@type': 'MediaObject',
      encodingFormat: 'text/markdown',
      contentUrl: entry.markdownUrl,
    },
    isAccessibleForFree: true,
    license: 'https://opensource.org/licenses/MIT',
  },
  breadcrumb(entry),
];
