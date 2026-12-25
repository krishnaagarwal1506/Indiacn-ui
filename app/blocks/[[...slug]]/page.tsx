import { ContentPage, getContentMetadata } from '@/components/docs/content-page';
import { blockSource } from '@/utils/source';

import type { Metadata } from 'next';

export default async function Page(props: PageProps<'/blocks/[[...slug]]'>) {
  const { slug } = await props.params;
  return <ContentPage section='blocks' slug={slug} />;
}

export async function generateStaticParams() {
  return blockSource.generateParams();
}

export async function generateMetadata(props: PageProps<'/blocks/[[...slug]]'>): Promise<Metadata> {
  const { slug } = await props.params;
  return getContentMetadata({ section: 'blocks', slug });
}
