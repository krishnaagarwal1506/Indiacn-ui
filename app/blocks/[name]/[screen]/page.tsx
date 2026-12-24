import { notFound } from 'next/navigation';

import { BLOCKS, getBlock } from '@/registry/blocks';

import type { Metadata } from 'next';

export const dynamicParams = false;

export function generateStaticParams() {
  return BLOCKS.flatMap(({ name, screens }) => screens.map(({ id }) => ({ name, screen: id })));
}

export async function generateMetadata(
  props: PageProps<'/blocks/[name]/[screen]'>,
): Promise<Metadata> {
  const { name, screen } = await props.params;
  const block = getBlock(name);
  const title = block?.screens.find(({ id }) => id === screen)?.title;

  return {
    title: block && title ? `${block.title}: ${title}` : 'Block preview',
    robots: { index: false, follow: false },
  };
}

export default async function BlockPage(props: PageProps<'/blocks/[name]/[screen]'>) {
  const { name, screen } = await props.params;
  const Screen = getBlock(name)?.screens.find(({ id }) => id === screen)?.component;
  if (!Screen) notFound();

  return <Screen />;
}
