import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/notebook/page';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { notFound } from 'next/navigation';

import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/constants';
import { getMDXComponents } from '@/utils/mdx-components';
import { blockSource, source } from '@/utils/source';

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

/** Finds the page of a slug, with its full address. */
function findPage({ section, slug }: IContentPageProps) {
  const page = SECTIONS[section].source.getPage(slug);
  if (!page) notFound();
  return { page, url: `${SITE_URL}/${[section, ...(slug ?? [])].join('/')}` };
}

/** A page of the docs or of the blocks. */
export function ContentPage({ section, slug }: IContentPageProps) {
  const { page, url } = findPage({ section, slug });
  const MDX = page.data.body;
  const { toc, full, title, description } = page.data;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      {
        '@type': 'ListItem',
        position: 2,
        name: SECTIONS[section].title,
        item: `${SITE_URL}/${section}`,
      },
      ...(slug?.length ? [{ '@type': 'ListItem', position: 3, name: title, item: url }] : []),
    ],
  };

  return (
    <>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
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
  const { page, url } = findPage(props);
  const description = page.data.description || SITE_DESCRIPTION;
  const modifiedTime = new Date().toISOString();

  return {
    title: page.data.title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: page.data.title,
      description,
      url,
      siteName: SITE_NAME,
      type: 'article',
      publishedTime: '2025-01-01T00:00:00.000Z',
      modifiedTime,
      authors: ['IndiaCN Community'],
      images: [
        {
          url: '/opengraph-image',
          width: 1200,
          height: 630,
          alt: page.data.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: page.data.title,
      description,
      images: ['/twitter-image'],
    },
  };
}
