import { cva, type VariantProps } from 'class-variance-authority';
import { ComponentProps, ReactNode } from 'react';

import { Body2, Body3, Label1 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 image: full width, `object-fit: cover`, a neutral-subtle fill while it
 * loads, square corners or a 0.75rem radius, and 1:1, 4:3, 3:1 and 5:2 ratios.
 * Overlay: a full-width bar at the top or bottom with 1rem padding, a 0.5rem gap,
 * a 16px/22px semibold title, 14px text (12px in the wide ratios) and a 20px icon
 * on the right. The bar is the inverse neutral at 70% (60% in dark) with inverse
 * text, which stays above 4.5:1 on any photo behind it.
 *
 * Beyond 3.4: `alt` is required by the types.
 */
const IMAGE_SHAPES = {
  sharp: '',
  rounded: 'rounded-lg',
} as const;

const IMAGE_RATIOS = {
  auto: '',
  '1:1': 'aspect-square',
  '4:3': 'aspect-4/3',
  '3:1': 'aspect-3/1',
  '5:2': 'aspect-5/2',
} as const;

const IMAGE_VARIANTS = cva('bg-neutral-subtle block h-auto w-full max-w-full object-cover', {
  variants: { shape: IMAGE_SHAPES, ratio: IMAGE_RATIOS },
  defaultVariants: { shape: 'sharp', ratio: 'auto' },
});

const IMAGE_FRAME_VARIANTS = cva(
  'relative block w-full overflow-hidden [&>[data-slot=image]]:size-full [&>[data-slot=image]]:rounded-none',
  {
    variants: { shape: IMAGE_SHAPES, ratio: IMAGE_RATIOS },
    defaultVariants: { shape: 'sharp', ratio: 'auto' },
  },
);

const IMAGE_OVERLAY_VARIANTS = cva(
  'bg-inverse/70 text-inverse-foreground dark:bg-inverse/60 absolute inset-x-0 flex items-start justify-between gap-2 p-4 [&>svg]:size-5 [&>svg]:shrink-0',
  {
    variants: {
      position: {
        bottom: 'bottom-0',
        top: 'top-0',
        full: 'inset-y-0',
      },
    },
    defaultVariants: { position: 'bottom' },
  },
);

type TImageShape = keyof typeof IMAGE_SHAPES;
type TImageRatio = keyof typeof IMAGE_RATIOS;

interface IImageProps extends ComponentProps<'img'>, VariantProps<typeof IMAGE_VARIANTS> {
  /** What the image shows. Pass an empty string when it is decorative. */
  alt: string;
}

/**
 * A responsive image (UX4G 3.4 Image) with square or rounded corners and an
 * optional fixed ratio. It renders a plain `<img>`; to use a framework image
 * component, give that component `IMAGE_VARIANTS()` as its class.
 */
function Image({ className, shape, ratio, alt, ...props }: IImageProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- ships to projects that may not use Next.js
    <img
      data-slot='image'
      alt={alt}
      className={cn(IMAGE_VARIANTS({ shape, ratio }), className)}
      {...props}
    />
  );
}

interface IImageFrameProps
  extends ComponentProps<'figure'>,
    VariantProps<typeof IMAGE_FRAME_VARIANTS> {}

/** Holds an `Image` and its `ImageOverlay`. Set `shape` and `ratio` here, not on the image. */
function ImageFrame({ className, shape, ratio, ...props }: IImageFrameProps) {
  return (
    <figure
      data-slot='image-frame'
      className={cn(IMAGE_FRAME_VARIANTS({ shape, ratio }), className)}
      {...props}
    />
  );
}

interface IImageOverlayProps
  extends ComponentProps<'figcaption'>,
    VariantProps<typeof IMAGE_OVERLAY_VARIANTS> {
  /** Icon on the right, 20px. Mark it `aria-hidden` unless it adds meaning. */
  icon?: ReactNode;
}

/** Caption over the image: a bar at the top or bottom, or the full height. */
function ImageOverlay({ className, position, icon, children, ...props }: IImageOverlayProps) {
  return (
    <figcaption
      data-slot='image-overlay'
      className={cn(IMAGE_OVERLAY_VARIANTS({ position }), className)}
      {...props}
    >
      <div className='flex min-w-0 flex-col gap-2'>{children}</div>
      {icon}
    </figcaption>
  );
}

/** Title of an `ImageOverlay`, 16px semibold. */
function ImageOverlayTitle({ className, ...props }: ComponentProps<'span'>) {
  return (
    <Label1
      className={cn('text-base leading-[1.375rem] font-semibold tracking-normal', className)}
      {...props}
    />
  );
}

interface IImageOverlayDescriptionProps extends ComponentProps<'p'> {
  /** m is 14px. s is 12px, which UX4G uses in the 3:1 and 5:2 ratios. */
  size?: 's' | 'm';
}

/** Text of an `ImageOverlay`. */
function ImageOverlayDescription({
  className,
  size = 'm',
  ...props
}: IImageOverlayDescriptionProps) {
  const Text = size === 's' ? Body3 : Body2;

  return <Text className={cn('tracking-normal', className)} {...props} />;
}

export type {
  IImageFrameProps,
  IImageOverlayDescriptionProps,
  IImageOverlayProps,
  IImageProps,
  TImageRatio,
  TImageShape,
};

export {
  Image,
  ImageFrame,
  ImageOverlay,
  ImageOverlayDescription,
  ImageOverlayTitle,
  IMAGE_VARIANTS,
};
