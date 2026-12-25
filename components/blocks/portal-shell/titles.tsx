import { ComponentProps } from 'react';

import { Display1, Headline2, Headline3 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/** The page `h1`, at UX4G's heading-l size. Use one per page. */
function PageTitle({ className, ...props }: ComponentProps<'h1'>) {
  return (
    <Display1
      className={cn('text-neutral m-0 text-2xl leading-8 font-semibold tracking-normal', className)}
      {...props}
    />
  );
}

/** Heading of a section of the page, an `h2`. */
function SectionTitle({ className, ...props }: ComponentProps<'h2'>) {
  return (
    <Headline2
      className={cn('text-neutral m-0 text-lg leading-6 font-semibold tracking-normal', className)}
      {...props}
    />
  );
}

/** Heading inside a section, such as the title of a card, an `h3`. */
function SubsectionTitle({ className, ...props }: ComponentProps<'h3'>) {
  return (
    <Headline3
      className={cn(
        'text-neutral m-0 text-base leading-6 font-semibold tracking-normal',
        className,
      )}
      {...props}
    />
  );
}

export { PageTitle, SectionTitle, SubsectionTitle };
