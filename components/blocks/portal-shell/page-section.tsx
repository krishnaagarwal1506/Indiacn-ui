'use client';

import { ComponentProps, ReactNode, useId } from 'react';

import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { Body2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

interface IPageSectionProps extends Omit<ComponentProps<'section'>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  /** A link at the end of the heading row. */
  action?: ReactNode;
}

/** A full-width band of a public page, with its heading. Alternate `bg-neutral-0` between them. */
function PageSection({
  className,
  title,
  description,
  action,
  children,
  ...props
}: IPageSectionProps) {
  const id = useId();

  return (
    <section aria-labelledby={id} className={cn('w-full', className)} {...props}>
      <div className='mobile:px-4 mobile:py-8 mx-auto flex max-w-[75rem] flex-col gap-6 px-6 py-12'>
        <div className='flex flex-wrap items-end justify-between gap-3'>
          <div className='flex min-w-0 flex-col gap-1'>
            <SectionTitle id={id} className='text-2xl leading-8'>
              {title}
            </SectionTitle>
            {description && <Body2 className='m-0 text-neutral-700'>{description}</Body2>}
          </div>
          {action}
        </div>
        {children}
      </div>
    </section>
  );
}

export { PageSection };
