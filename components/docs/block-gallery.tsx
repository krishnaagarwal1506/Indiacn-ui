import Link from 'next/link';

import { BlockThumbnail } from '@/components/docs/block-thumbnail';
import { getBlock } from '@/registry/blocks';
import { blockSource } from '@/utils/source';

/** Cards with a picture of each block, which lead to its page. */
export function BlockGallery({ names }: { names: string[] }) {
  return (
    <ul className='not-prose my-6 grid list-none gap-5 p-0 sm:grid-cols-2'>
      {names.map(name => {
        const block = getBlock(name);
        const page = blockSource.getPage([name]);
        // A typo should fail the build, not publish an empty card.
        if (!block || !page) throw new Error(`BlockGallery: no block named "${name}"`);
        return (
          <li
            key={name}
            className='has-[a:focus-visible]:shadow-focus-ring bg-neutral-0 hover:border-primary-300 relative overflow-hidden rounded-lg border border-neutral-200'
          >
            <BlockThumbnail src={`/view/${name}/${block.screens[0].id}`} />
            <div className='flex flex-col gap-1 p-4'>
              <Link
                href={page.url}
                className='text-neutral font-semibold no-underline after:absolute after:inset-0 focus-visible:outline-hidden'
              >
                {block.title}
              </Link>
              <div className='text-sm text-neutral-700'>{page.data.description}</div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
