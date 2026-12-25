import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/notebook/page';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { notFound } from 'next/navigation';

import { JsonLd } from '@/components/docs/json-ld';
import { SITE_NAME, SITE_URL } from '@/constants';
import { getMDXComponents } from '@/utils/mdx-components';
import {
  getArticleSchema,
  getBreadcrumbSchema,
  getOgImageUrl,
  getSeoDescription,
  getSeoTitle,
} from '@/utils/seo';
import { SOCIAL_CARD_SIZE } from '@/utils/social-card';
import { blockSource, getLastModified, source } from '@/utils/source';

import type { Metadata } from 'next';

/** The sections of the site that are written in MDX. */
const SECTIONS = {
  docs: { title: 'Docs', source },
  blocks: { title: 'Blocks', source: blockSource },
};

type TContentSection = keyof typeof SECTIONS;

interface IContentPageProps {
  section: TContentSection;
  slug: string[] | undefined;
}

/** Finds the page of a slug, with what search engines and social cards need to know about it. */
function findPage({ section, slug = [] }: IContentPageProps) {
  const page = SECTIONS[section].source.getPage(slug);
  if (!page) notFound();
  return {
    page,
    seo: {
      title: getSeoTitle(section, page.data),
      description: getSeoDescription(section, page.data),
      url: `${SITE_URL}${page.url}`,
      image: getOgImageUrl(section, page.slugs),
      lastModified: getLastModified(page.data),
    },
  };
}

/** The section, any pages above this one (Chart, for a chart type), then the page. */
function getBreadcrumbs({ section, slug = [] }: IContentPageProps) {
  const { title, source: pages } = SECTIONS[section];
  const parents = slug.flatMap((_, index) => {
    const page = pages.getPage(slug.slice(0, index + 1));
    return page ? [{ name: page.data.title, path: page.url }] : [];
  });
  return [{ name: title, path: `/${section}` }, ...parents];
}

/** A page of the docs or of the blocks. */
export function ContentPage({ section, slug }: IContentPageProps) {
  const { page, seo } = findPage({ section, slug });
  const MDX = page.data.body;
  const { toc, full, title, description } = page.data;

  return (
    <>
      <JsonLd data={getBreadcrumbSchema(getBreadcrumbs({ section, slug }))} />
      <JsonLd data={getArticleSchema(seo)} />
      <DocsPage toc={toc} full={full}>
        <DocsTitle>{title}</DocsTitle>
        <DocsDescription>{description}</DocsDescription>
        <DocsBody>
          <MDX
            components={getMDXComponents({
              // this allows you to link to other pages with relative file paths
              a: createRelativeLink(SECTIONS[section].source, page),
            })}
          />
        </DocsBody>
      </DocsPage>
    </>
  );
}

/** Title, description and social cards of a page. */
export function getContentMetadata(props: IContentPageProps): Metadata {
  const { title, description, url, image, lastModified } = findPage(props).seo;
  const images = [{ url: image, ...SOCIAL_CARD_SIZE, alt: title }];

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: 'en_IN',
      type: 'article',
      modifiedTime: lastModified?.toISOString(),
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images,
    },
  };
}
