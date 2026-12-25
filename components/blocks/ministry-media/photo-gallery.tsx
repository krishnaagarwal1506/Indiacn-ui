'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { KeyboardEvent, useRef, useState } from 'react';

import { MediaPicture } from '@/components/blocks/ministry-media/media-picture';
import { TileText } from '@/components/blocks/ministry-media/tile-text';
import { TILE_CLASSES } from '@/components/blocks/ministry-media/utils';
import { Button } from '@/components/ui/button';
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from '@/components/ui/modal';
import { Body2, Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

import type { IMinistryPhoto } from '@/components/blocks/ministry-media/types';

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

export { PhotoGallery };
