import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
// import { DocsPage, DocsDescription, DocsTitle, DocsBody } from 'fumadocs-ui/layouts/notebook/page';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { notFound } from 'next/navigation';

import { SITE_NAME } from '@/constants';
import { getMDXComponents } from '@/utils/mdx-components';
import { getDocEntries, getDocEntry } from '@/utils/seo/docs';
import { docPageGraph, docsIndexGraph, jsonLd } from '@/utils/seo/schema';
import { source } from '@/utils/source';

import type { Metadata } from 'next';

export default async function Page(props: PageProps<'/docs/[[...slug]]'>) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const MDX = page.data.body;
  const { toc, full, title, description } = page.data;

  const entry = getDocEntry(params.slug);
  // The index describes the collection it heads; a component page describes
  // itself as an article. Both carry the same breadcrumb.
  const graph = entry
    ? entry.slugs.length
      ? docPageGraph(entry)
      : docsIndexGraph(entry, getDocEntries())
    : [];

  return (
    <>
      <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: jsonLd(graph) }} />
      <DocsPage toc={toc} full={full}>
        <DocsTitle>{title}</DocsTitle>
        <DocsDescription>{description}</DocsDescription>
        <DocsBody>
          <MDX
            components={getMDXComponents({
              // this allows you to link to other pages with relative file paths
              a: createRelativeLink(source, page),
            })}
          />
        </DocsBody>
      </DocsPage>
    </>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(props: PageProps<'/docs/[[...slug]]'>): Promise<Metadata> {
  const params = await props.params;
  const entry = getDocEntry(params.slug);
  if (!entry) notFound();

  return {
    title: entry.title,
    description: entry.description,
    alternates: {
      canonical: entry.url,
      // Points agents at the plain-markdown twin of this page.
      types: { 'text/markdown': entry.markdownUrl },
    },
    openGraph: {
      title: entry.title,
      description: entry.description,
      url: entry.url,
      siteName: SITE_NAME,
      locale: 'en_IN',
      type: 'article',
      // Real dates from the committed git snapshot, replacing a hardcoded
      // publish date and a modified date that was just the build clock.
      publishedTime: entry.publishedTime,
      modifiedTime: entry.modifiedTime,
      authors: ['IndiaCN Community'],
      images: [{ url: entry.ogImageUrl, width: 1200, height: 630, alt: entry.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: entry.title,
      description: entry.description,
      images: [entry.ogImageUrl],
    },
  };
}
