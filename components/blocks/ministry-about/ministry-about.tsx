'use client';

import { ArrowRight } from 'lucide-react';
import { ComponentProps, ReactNode, useId } from 'react';

import { MinisterCard } from '@/components/blocks/ministry-about/minister-card';
import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import type { IMinister } from '@/components/blocks/ministry-about/types';

interface IMinistryAboutProps extends Omit<ComponentProps<'div'>, 'title'> {
  title: ReactNode;
  /** What the ministry does. */
  children: ReactNode;
  /** Picture beside the text. */
  image?: ReactNode;
  /** Page with more about the ministry. */
  aboutHref?: string;
  ministers?: IMinister[];
  ministersTitle?: string;
}

const NO_MINISTERS: IMinister[] = [];

/** What the ministry does, and who leads it. */
function MinistryAbout({
  className,
  title,
  children,
  image,
  aboutHref,
  ministers = NO_MINISTERS,
  ministersTitle = 'Our ministers',
  ...props
}: IMinistryAboutProps) {
  const id = useId();

  return (
    <div className={cn('w-full bg-neutral-50', className)} {...props}>
      <div className='mobile:px-4 mobile:py-8 mobile:gap-8 mx-auto flex max-w-[75rem] flex-col gap-12 px-6 py-12'>
        <section
          aria-labelledby={`${id}-about`}
          className={cn('grid items-center gap-8', image && 'lg:grid-cols-2')}
        >
          {image}
          <div className='flex min-w-0 flex-col items-start gap-4'>
            <SectionTitle id={`${id}-about`} className='text-2xl leading-8'>
              {title}
            </SectionTitle>
            <div className='flex max-w-prose flex-col gap-3 text-base leading-6 text-neutral-700'>
              {children}
            </div>
            {aboutHref && (
              <Button
                asChild
                variant='outline'
                suffixIcon={<ArrowRight aria-hidden />}
                className='mobile:min-h-11'
              >
                <a href={aboutHref}>More about us</a>
              </Button>
            )}
          </div>
        </section>
        {ministers.length > 0 && (
          <section aria-labelledby={`${id}-ministers`} className='flex flex-col gap-6'>
            <SectionTitle id={`${id}-ministers`} className='text-2xl leading-8'>
              {ministersTitle}
            </SectionTitle>
            <ul role='list' className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
              {ministers.map(minister => (
                <li key={`${minister.name}-${minister.role}`}>
                  <MinisterCard minister={minister} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

export type { IMinistryAboutProps };
export { MinistryAbout };
