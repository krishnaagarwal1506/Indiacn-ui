import { PlayCircle } from 'lucide-react';

import { MediaPicture } from '@/components/blocks/ministry-media/media-picture';
import { TileText } from '@/components/blocks/ministry-media/tile-text';
import { TILE_CLASSES } from '@/components/blocks/ministry-media/utils';
import { Label2 } from '@/components/ui/typography';

import type { IMinistryVideo } from '@/components/blocks/ministry-media/types';

/** Videos as links to the pages that play them. */
function VideoGrid({ videos }: { videos: IMinistryVideo[] }) {
  return (
    <ul role='list' className='grid grid-cols-2 gap-4 lg:grid-cols-3'>
      {videos.map(({ id, title, href, date, duration, thumbnail }) => (
        <li key={id} className='flex'>
          <a href={href} className={TILE_CLASSES}>
            <div className='relative'>
              <MediaPicture src={thumbnail} alt='' className='aspect-4/3' />
              <div className='bg-inverse text-inverse-foreground absolute right-2 bottom-2 flex items-center gap-1 rounded-sm px-2 py-1'>
                <PlayCircle aria-hidden className='size-4' />
                <Label2>{duration}</Label2>
              </div>
            </div>
            <TileText title={title} note={date} />
          </a>
        </li>
      ))}
    </ul>
  );
}

export { VideoGrid };
