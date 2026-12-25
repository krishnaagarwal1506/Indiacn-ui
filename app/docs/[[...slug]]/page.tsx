import { ContentPage, getContentMetadata } from '@/components/docs/content-page';
import { source } from '@/utils/source';

import type { Metadata } from 'next';

export default async function Page(props: PageProps<'/docs/[[...slug]]'>) {
  const { slug } = await props.params;
  return <ContentPage section='docs' slug={slug} />;
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(props: PageProps<'/docs/[[...slug]]'>): Promise<Metadata> {
  const { slug } = await props.params;
  return getContentMetadata({ section: 'docs', slug });
}
