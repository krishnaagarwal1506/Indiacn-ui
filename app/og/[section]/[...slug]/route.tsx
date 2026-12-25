import { notFound } from 'next/navigation';

import { SITE_DESCRIPTION } from '@/constants';
import { getSeoTitle } from '@/utils/seo';
import { renderSocialCard } from '@/utils/social-card';
import { blockSource, source } from '@/utils/source';

export const dynamic = 'force-static';
export const dynamicParams = false;

const SECTIONS = {
  docs: { label: 'Component', source },
  blocks: { label: 'Block', source: blockSource },
};

export function generateStaticParams() {
  return Object.entries(SECTIONS).flatMap(([section, { source: pages }]) =>
    pages.getPages().map(({ slugs }) => ({ section, slug: [...slugs, 'image.png'] })),
  );
}

/** Social card of a docs or block page, at the page's own path under /og. Drawn at build time. */
export async function GET(_request: Request, { params }: RouteContext<'/og/[section]/[...slug]'>) {
  const { section, slug } = await params;
  if (section !== 'docs' && section !== 'blocks') notFound();

  const { label, source: pages } = SECTIONS[section];
  const page = pages.getPage(slug.slice(0, -1));
  if (!page) notFound();

  return renderSocialCard({
    title: getSeoTitle(section, page.data),
    description: page.data.description ?? SITE_DESCRIPTION,
    label: page.data.installable ? label : 'Guide',
  });
}
