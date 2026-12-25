import fs from 'node:fs/promises';
import path from 'node:path';

import { highlightCode } from '@/components/docs/highlight-code';
import { BLOCKS } from '@/registry/blocks';
import registry from '@/registry.json';

import type { IBlockFile } from '@/components/docs/block-files';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return BLOCKS.map(({ name }) => ({ name }));
}

/** The files a block installs, then the code of its previews. Built once, with the site. */
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const files: { path: string; target?: string }[] =
    registry.items.find(entry => entry.name === name)?.files ?? [];
  const sources = [
    ...files.map(({ path: filePath, target = filePath }) => ({ path: filePath, title: target })),
    { path: `components/examples/blocks/${name}-demo.tsx`, title: 'Preview examples' },
  ];

  const contents: IBlockFile[] = await Promise.all(
    sources.map(async source => {
      // Only read while building, so the sources need not be deployed.
      const code = await fs.readFile(
        path.join(/* turbopackIgnore: true */ process.cwd(), source.path),
        'utf-8',
      );
      return { title: source.title, code, html: await highlightCode(code, 'tsx') };
    }),
  );
  return Response.json(contents);
}
