'use client';

import { ChevronRight } from 'lucide-react';
import { ComponentProps, ReactNode, useId } from 'react';

import { MinistryTicker } from '@/components/blocks/ministry-hero/ministry-ticker';
import { PageTitle, SectionTitle } from '@/components/blocks/portal-shell/titles';
import { Card } from '@/components/ui/card';
import { Link } from '@/components/ui/link';
import { Tag } from '@/components/ui/tag';
import { Body1, Body2, Label1, Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

import type { IMinistryUpdate } from '@/components/blocks/ministry-hero/types';

interface IMinistryNotice {
  id: string;
  title: string;
  href: string;
  /** Date to show. */
  date: string;
  /** Adds a New tag. */
  isNew?: boolean;
}

interface IMinistryFigure {
  value: string;
  label: string;
}

interface IMinistryHeroProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** The page `h1`. */
  title: ReactNode;
  description?: ReactNode;
  /** Buttons under the text. They sit on the brand colour, so use the outline variant. */
  actions?: ReactNode;
  notices?: IMinistryNotice[];
  noticesTitle?: string;
  /** Page with every notice. */
  noticesHref?: string;
  updates?: IMinistryUpdate[];
  figures?: IMinistryFigure[];
  figuresTitle?: string;
  /** Source and date of the figures. */
  figuresNote?: ReactNode;
}

const NO_NOTICES: IMinistryNotice[] = [];

const NO_UPDATES: IMinistryUpdate[] = [];

const NO_FIGURES: IMinistryFigure[] = [];

/** Banner with important information, the latest updates and key figures. */
function MinistryHero({
  className,
  title,
  description,
  actions,
  notices = NO_NOTICES,
  noticesTitle = 'Important information',
  noticesHref,
  updates = NO_UPDATES,
  figures = NO_FIGURES,
  figuresTitle = 'Key figures',
  figuresNote,
  ...props
}: IMinistryHeroProps) {
  const id = useId();

  return (
    <div className={cn('w-full', className)} {...props}>
      <div className='bg-primary text-primary-foreground'>
        <div className='mobile:px-4 mobile:py-8 mx-auto grid max-w-[75rem] items-center gap-8 px-6 py-14 lg:grid-cols-[minmax(0,1fr)_24rem]'>
          <div className='flex min-w-0 flex-col gap-4'>
            <PageTitle className='text-primary-foreground mobile:text-3xl mobile:leading-10 text-[2.5rem] leading-12 text-balance'>
              {title}
            </PageTitle>
            {description && <Body1 className='max-w-prose'>{description}</Body1>}
            {actions && <div className='mobile:flex-col flex flex-wrap gap-3 pt-2'>{actions}</div>}
          </div>
          {notices.length > 0 && (
            <section aria-labelledby={`${id}-notices`}>
              <Card className='gap-1 p-4'>
                <SectionTitle id={`${id}-notices`}>{noticesTitle}</SectionTitle>
                <ul role='list' className='flex flex-col divide-y divide-neutral-200'>
                  {notices.map(({ id: noticeId, title: noticeTitle, href, date, isNew }) => (
                    <li key={noticeId} className='flex flex-col gap-1 py-3'>
                      <Link href={href} size='s'>
                        {noticeTitle}
                      </Link>
                      <div className='flex flex-wrap items-center gap-2'>
                        <Label2 className='text-neutral-700'>{date}</Label2>
                        {isNew && (
                          <Tag size='s' color='success'>
                            New
                          </Tag>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
                {noticesHref && (
                  <Link
                    href={noticesHref}
                    size='s'
                    suffixIcon={<ChevronRight aria-hidden />}
                    className='mobile:min-h-11'
                  >
                    View all notices
                  </Link>
                )}
              </Card>
            </section>
          )}
        </div>
      </div>
      <MinistryTicker updates={updates} />
      {figures.length > 0 && (
        <section aria-labelledby={`${id}-figures`} className='bg-neutral-0'>
          <div className='mobile:px-4 mobile:py-8 mx-auto flex max-w-[75rem] flex-col gap-6 px-6 py-12'>
            <SectionTitle id={`${id}-figures`} className='text-2xl leading-8'>
              {figuresTitle}
            </SectionTitle>
            <dl className='grid grid-cols-2 gap-4 lg:grid-cols-4'>
              {figures.map(({ value, label }) => (
                <div
                  key={label}
                  className='bg-primary-50 mobile:p-4 flex min-w-0 flex-col-reverse justify-end gap-1 rounded-lg p-6'
                >
                  <dt>
                    <Label1 className='text-neutral'>{label}</Label1>
                  </dt>
                  <dd className='text-primary-800 mobile:text-2xl m-0 text-3xl font-semibold wrap-anywhere'>
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            {figuresNote && <Body2 className='text-neutral-700'>{figuresNote}</Body2>}
          </div>
        </section>
      )}
    </div>
  );
}

export type { IMinistryFigure, IMinistryHeroProps, IMinistryNotice };
export { MinistryHero };
