import { Info } from 'lucide-react';

import {
  Image,
  ImageFrame,
  ImageOverlay,
  ImageOverlayDescription,
  ImageOverlayTitle,
} from '@/components/ui/image';

const PHOTO = 'https://picsum.photos/seed/indiacn/1200/800';

export function ImageDefault() {
  return (
    <div className='w-full max-w-sm'>
      <Image src={PHOTO} alt='Sample landscape' ratio='4:3' />
    </div>
  );
}

export function ImageRounded() {
  return (
    <div className='w-full max-w-sm'>
      <Image src={PHOTO} alt='Sample landscape' ratio='4:3' shape='rounded' />
    </div>
  );
}

export function ImageRatios() {
  return (
    <div className='grid w-full items-start gap-4 sm:grid-cols-2'>
      <Image src={PHOTO} alt='Sample landscape, 1:1' ratio='1:1' />
      <Image src={PHOTO} alt='Sample landscape, 4:3' ratio='4:3' />
      <Image src={PHOTO} alt='Sample landscape, 3:1' ratio='3:1' />
      <Image src={PHOTO} alt='Sample landscape, 5:2' ratio='5:2' />
    </div>
  );
}

export function ImageOverlayBottom() {
  return (
    <div className='w-full max-w-sm'>
      <ImageFrame ratio='4:3' shape='rounded'>
        <Image src={PHOTO} alt='Sample landscape' />
        <ImageOverlay icon={<Info aria-hidden />}>
          <ImageOverlayTitle>Heritage sites</ImageOverlayTitle>
          <ImageOverlayDescription>Plan a visit and book entry online.</ImageOverlayDescription>
        </ImageOverlay>
      </ImageFrame>
    </div>
  );
}

export function ImageOverlayTop() {
  return (
    <div className='w-full max-w-sm'>
      <ImageFrame ratio='4:3'>
        <Image src={PHOTO} alt='Sample landscape' />
        <ImageOverlay position='top' icon={<Info aria-hidden />}>
          <ImageOverlayTitle>Heritage sites</ImageOverlayTitle>
          <ImageOverlayDescription>Plan a visit and book entry online.</ImageOverlayDescription>
        </ImageOverlay>
      </ImageFrame>
    </div>
  );
}

export function ImageOverlayFull() {
  return (
    <div className='w-full max-w-md'>
      <ImageFrame ratio='5:2' shape='rounded'>
        <Image src={PHOTO} alt='Sample landscape' />
        <ImageOverlay position='full' icon={<Info aria-hidden />}>
          <ImageOverlayTitle>Heritage sites</ImageOverlayTitle>
          <ImageOverlayDescription size='s'>
            Plan a visit and book entry online.
          </ImageOverlayDescription>
        </ImageOverlay>
      </ImageFrame>
    </div>
  );
}
