import { ArrowLeft } from 'lucide-react';
import { ComponentProps } from 'react';

import { Link } from '@/components/ui/link';
import { cn } from '@/lib/utils';

/** Link above the page content. */
function TrackerBackLink({ className, children = 'Back', ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      prefixIcon={<ArrowLeft aria-hidden className='rtl:rotate-180' />}
      className={cn('mobile:min-h-11', className)}
      {...props}
    >
      {children}
    </Link>
  );
}

/** Bordered box for one group of facts. */
function TrackerCard({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'bg-neutral-0 flex flex-col gap-3 rounded-lg border border-neutral-200 p-4',
        className,
      )}
      {...props}
    />
  );
}

/** Full-width buttons and links that end a tracker page. The main one comes first. */
function TrackerActions({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn('mobile:[&>*]:min-h-11 flex flex-col gap-3 [&>*]:w-full', className)}
      {...props}
    />
  );
}

export { TrackerActions, TrackerBackLink, TrackerCard };
