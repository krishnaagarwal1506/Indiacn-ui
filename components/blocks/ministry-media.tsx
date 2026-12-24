'use client';

import { ArrowRight, ChevronLeft, ChevronRight, ImageIcon, PlayCircle } from 'lucide-react';
import { ComponentProps, KeyboardEvent, ReactNode, useId, useRef, useState } from 'react';

import { SectionTitle, SubsectionTitle } from '@/components/blocks/portal-shell';
import { Button } from '@/components/ui/button';
import { Image } from '@/components/ui/image';
import { Link } from '@/components/ui/link';
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from '@/components/ui/modal';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Body2, Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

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

interface IMinistryPhoto {
  id: string;
  title: string;
  /** What the picture shows. */
  alt: string;
  date: string;
  /** Picture. A placeholder is shown without one. */
  src?: string;
  /** Smaller picture for the grid. */
  thumbnail?: string;
}

interface IMinistryVideo {
  id: string;
  title: string;
  /** Page that plays the video, with captions. */
  href: string;
  date: string;
  /** Such as `4 min 12 sec`. */
  duration: string;
  thumbnail?: string;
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

/** A picture, or a grey box with its description as the name when there is no file. */
function MediaPicture({ src, alt, className }: { alt: string; src?: string; className?: string }) {
  if (src) return <Image src={src} alt={alt} loading='lazy' className={className} />;

  return (
    <div
      {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })}
      className={cn(
        'from-primary-50 to-neutral-subtle flex w-full items-center justify-center bg-linear-to-br text-neutral-600',
        className,
      )}
    >
      <ImageIcon aria-hidden className='size-10' />
    </div>
  );
}

const TILE_CLASSES =
  'focus-visible:shadow-focus-ring group/tile flex w-full flex-col overflow-hidden rounded-lg border border-neutral-200 bg-neutral-0 text-left no-underline hover:border-primary-300 focus-visible:outline-hidden';

/** Title and date under a picture. */
function TileText({ title, note }: { title: string; note: string }) {
  return (
    <div className='flex flex-col gap-1 p-3'>
      <Body2 className='text-neutral font-medium group-hover/tile:underline'>{title}</Body2>
      <Label2 className='text-neutral-700'>{note}</Label2>
    </div>
  );
}

/** A photo that opens in the viewer. */
function PhotoTile({
  photo: { title, date, src, thumbnail },
  index,
  onOpen,
}: {
  photo: IMinistryPhoto;
  index: number;
  onOpen: (index: number) => void;
}) {
  const handleClick = () => onOpen(index);

  return (
    // eslint-disable-next-line eslint-frontend-rules/enforce-icon-button-aria-label -- TileText gives the button its name
    <button
      type='button'
      data-photo={index}
      aria-haspopup='dialog'
      onClick={handleClick}
      className={cn(TILE_CLASSES, 'cursor-pointer')}
    >
      <MediaPicture src={thumbnail ?? src} alt='' className='aspect-4/3' />
      <TileText title={title} note={date} />
    </button>
  );
}

/** Photos in a grid, and the viewer for one of them. */
function PhotoGallery({ photos }: { photos: IMinistryPhoto[] }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const gridRef = useRef<HTMLUListElement>(null);
  const photo = photos[index];
  const many = photos.length > 1;

  const handleOpen = (next: number) => {
    setIndex(next);
    setOpen(true);
  };
  const step = (by: number) => setIndex((index + by + photos.length) % photos.length);
  const handlePrevious = () => step(-1);
  const handleNext = () => step(1);
  const handleKeyDown = (event: KeyboardEvent) => {
    if (!many) return;
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  };
  // Back to the photo that was on screen last, which may not be the one that was opened.
  const handleCloseFocus = (event: Event) => {
    event.preventDefault();
    gridRef.current?.querySelector<HTMLElement>(`[data-photo="${index}"]`)?.focus();
  };

  return (
    <>
      <ul ref={gridRef} role='list' className='grid grid-cols-2 gap-4 lg:grid-cols-3'>
        {photos.map((item, position) => (
          <li key={item.id} className='flex'>
            <PhotoTile photo={item} index={position} onOpen={handleOpen} />
          </li>
        ))}
      </ul>
      {photo && (
        <Modal open={open} onOpenChange={setOpen}>
          <ModalContent
            size='l'
            backdrop='75'
            onKeyDown={handleKeyDown}
            onCloseAutoFocus={handleCloseFocus}
          >
            <ModalHeader closeLabel='Close photo'>
              <ModalTitle>{photo.title}</ModalTitle>
              <ModalDescription>{photo.date}</ModalDescription>
            </ModalHeader>
            <ModalBody>
              <MediaPicture
                src={photo.src}
                alt={photo.alt}
                className={cn(
                  'rounded-lg',
                  photo.src ? 'max-h-[60dvh] object-contain' : 'aspect-3/2',
                )}
              />
              <Body2 className='pt-3 text-neutral-700'>{photo.alt}</Body2>
            </ModalBody>
            {many && (
              <ModalFooter className='justify-between'>
                <Button
                  variant='outline'
                  onClick={handlePrevious}
                  prefixIcon={<ChevronLeft aria-hidden />}
                  className='mobile:min-h-11'
                >
                  Previous
                </Button>
                <Label2 role='status' className='text-neutral-700'>
                  {index + 1} of {photos.length}
                  <Label2 className='sr-only'>: {photo.title}</Label2>
                </Label2>
                <Button
                  variant='outline'
                  onClick={handleNext}
                  suffixIcon={<ChevronRight aria-hidden />}
                  className='mobile:min-h-11'
                >
                  Next
                </Button>
              </ModalFooter>
            )}
          </ModalContent>
        </Modal>
      )}
    </>
  );
}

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

export type { IMinistryMediaProps, IMinistryPhoto, IMinistryVideo, IPressRelease };
export { MinistryMedia };
