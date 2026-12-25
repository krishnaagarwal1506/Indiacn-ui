import { GITHUB_URL, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/constants';

export type TContentSection = 'docs' | 'blocks';

interface ISeoPage {
  title: string;
  description?: string;
  /** Replaces the generated search title. */
  seoTitle?: string;
  /** False for guides, which are not something to install. */
  installable?: boolean;
}

/** Search results cut descriptions off at about this length. */
const MAX_DESCRIPTION_LENGTH = 160;

const DESCRIPTION_SUFFIX: Record<TContentSection, string> = {
  docs: 'Free, accessible React and Tailwind CSS component. Install with the shadcn CLI.',
  blocks: 'Free React and Tailwind CSS block. Install with the shadcn CLI.',
};

/**
 * Title for search results and social cards. "Button" alone says neither what
 * the page is nor what it is for, which is what people search by.
 */
export function getSeoTitle(section: TContentSection, { title, seoTitle }: ISeoPage) {
  if (seoTitle) return seoTitle;
  return section === 'docs' ? `React ${title} Component` : `${title} Block for React and shadcn`;
}

/** The page's own description, plus how to get the component when there is room. */
export function getSeoDescription(section: TContentSection, page: ISeoPage) {
  const description = page.description || SITE_DESCRIPTION;
  if (page.installable === false) return description;
  const full = `${description} ${DESCRIPTION_SUFFIX[section]}`;
  return full.length <= MAX_DESCRIPTION_LENGTH ? full : description;
}

/** Address of the social card of a page. */
export function getOgImageUrl(section: TContentSection, slugs: string[]) {
  return `/og/${[section, ...slugs, 'image.png'].join('/')}`;
}

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

/** Who publishes the site. On every page, so that other schemas can point to it. */
export const SITE_SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': WEBSITE_ID,
      name: SITE_NAME,
      alternateName: ['IndiaCN', 'indiacn.in'],
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      inLanguage: 'en-IN',
      publisher: { '@id': ORGANIZATION_ID },
    },
    {
      '@type': 'Organization',
      '@id': ORGANIZATION_ID,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/icon.png`,
      sameAs: [GITHUB_URL],
    },
  ],
};

/** The library itself, described on the homepage only. */
export const SOURCE_CODE_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareSourceCode',
  name: SITE_NAME,
  description: SITE_DESCRIPTION,
  url: SITE_URL,
  codeRepository: GITHUB_URL,
  programmingLanguage: 'TypeScript',
  runtimePlatform: 'React',
  license: 'https://opensource.org/licenses/MIT',
  isAccessibleForFree: true,
  author: { '@id': ORGANIZATION_ID },
};

interface IArticle {
  title: string;
  description: string;
  url: string;
  image: string;
  lastModified?: Date;
}

/** A docs or block page. The date is left out when git cannot tell it. */
export function getArticleSchema({ title, description, url, image, lastModified }: IArticle) {
  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: title,
    description,
    url,
    image: `${SITE_URL}${image}`,
    inLanguage: 'en-IN',
    ...(lastModified && { dateModified: lastModified.toISOString() }),
    isPartOf: { '@id': WEBSITE_ID },
    author: { '@id': ORGANIZATION_ID },
    publisher: { '@id': ORGANIZATION_ID },
  };
}

/** Breadcrumbs from the homepage down. `path` is relative to the site. */
export function getBreadcrumbSchema(crumbs: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '' }, ...crumbs].map(({ name, path }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: `${SITE_URL}${path}`,
    })),
  };
}
