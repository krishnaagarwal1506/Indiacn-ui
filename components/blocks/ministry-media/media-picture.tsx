import { ImageIcon } from 'lucide-react';

import { Image } from '@/components/ui/image';
import { cn } from '@/lib/utils';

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

export { MediaPicture };
