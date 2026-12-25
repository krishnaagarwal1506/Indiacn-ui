'use client';

import { ArrowRight } from 'lucide-react';
import { ComponentProps, ReactNode, useId } from 'react';

import { PhotoGallery } from '@/components/blocks/ministry-media/photo-gallery';
import { VideoGrid } from '@/components/blocks/ministry-media/video-grid';
import { SectionTitle, SubsectionTitle } from '@/components/blocks/portal-shell/titles';
import { Link } from '@/components/ui/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

import type { IMinistryPhoto, IMinistryVideo } from '@/components/blocks/ministry-media/types';

/*
 * Press releases, photos and videos, after the gallery of UX4G's website
 * template 1, redrawn with 3.4 tokens. The template is a slider inside tabs
 * inside tabs. Here the photos are a grid, and one opens in a Modal with
 * previous and next buttons and the arrow keys.
 */

interface IPressRelease {
  id: string;
  title: string;
  href: string;
  /** Date to show. */
  date: string;
  /** Type and size of a file, such as `PDF, 240 KB`. */
  note?: string;
}

interface IMinistryMediaProps extends Omit<ComponentProps<'section'>, 'title'> {
  releases?: IPressRelease[];
  photos?: IMinistryPhoto[];
  videos?: IMinistryVideo[];
  title?: ReactNode;
  /** Page with every press release. */
  allReleasesHref?: string;
  /** Page with the whole gallery. */
  galleryHref?: string;
}

const NO_RELEASES: IPressRelease[] = [];

const NO_PHOTOS: IMinistryPhoto[] = [];

const NO_VIDEOS: IMinistryVideo[] = [];

/** Press releases, photos and videos of the ministry. */
function MinistryMedia({
  className,
  releases = NO_RELEASES,
  photos = NO_PHOTOS,
  videos = NO_VIDEOS,
  title = 'Media',
  allReleasesHref,
  galleryHref,
  ...props
}: IMinistryMediaProps) {
  const id = useId();
  const hasGallery = photos.length > 0 || videos.length > 0;

  return (
    <section aria-labelledby={id} className={cn('w-full bg-neutral-50', className)} {...props}>
      <div className='mobile:px-4 mobile:py-8 mx-auto flex max-w-[75rem] flex-col gap-6 px-6 py-12'>
        <SectionTitle id={id} className='text-2xl leading-8'>
          {title}
        </SectionTitle>
        <div
          className={cn(
            'grid items-start gap-8',
            releases.length > 0 && hasGallery && 'lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]',
          )}
        >
          {releases.length > 0 && (
            <div className='bg-neutral-0 flex min-w-0 flex-col gap-1 rounded-lg border border-neutral-200 p-4'>
              <SubsectionTitle>Press releases</SubsectionTitle>
              <ul role='list' className='flex flex-col divide-y divide-neutral-200'>
                {releases.map(({ id: releaseId, title: releaseTitle, href, date, note }) => (
                  <li key={releaseId} className='flex flex-col gap-1 py-3'>
                    <Link href={href} size='s'>
                      {releaseTitle}
                    </Link>
                    <Label2 className='text-neutral-700'>{note ? `${date}, ${note}` : date}</Label2>
                  </li>
                ))}
              </ul>
              {allReleasesHref && (
                <Link
                  href={allReleasesHref}
                  size='s'
                  suffixIcon={<ArrowRight aria-hidden />}
                  className='mobile:min-h-11'
                >
                  View all press releases
                </Link>
              )}
            </div>
          )}
          {hasGallery && (
            <div className='flex min-w-0 flex-col gap-3'>
              <div className='flex flex-wrap items-center justify-between gap-3'>
                <SubsectionTitle id={`${id}-gallery`}>Gallery</SubsectionTitle>
                {galleryHref && (
                  <Link
                    href={galleryHref}
                    size='s'
                    suffixIcon={<ArrowRight aria-hidden />}
                    className='mobile:min-h-11'
                  >
                    View full gallery
                  </Link>
                )}
              </div>
              {photos.length > 0 && videos.length > 0 ? (
                <Tabs variant='pill' defaultValue='photos'>
                  <TabsList aria-labelledby={`${id}-gallery`}>
                    <TabsTrigger value='photos' className='mobile:h-11'>
                      Photos
                    </TabsTrigger>
                    <TabsTrigger value='videos' className='mobile:h-11'>
                      Videos
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value='photos'>
                    <PhotoGallery photos={photos} />
                  </TabsContent>
                  <TabsContent value='videos'>
                    <VideoGrid videos={videos} />
                  </TabsContent>
                </Tabs>
              ) : photos.length > 0 ? (
                <PhotoGallery photos={photos} />
              ) : (
                <VideoGrid videos={videos} />
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export type { IMinistryMediaProps, IPressRelease };
export { MinistryMedia };
