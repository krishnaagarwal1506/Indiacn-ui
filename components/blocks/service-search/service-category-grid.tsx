'use client';

import { useId } from 'react';

import { SectionTitle, SubsectionTitle } from '@/components/blocks/portal-shell/titles';
import { countServices } from '@/components/blocks/service-search/utils';
import { Body2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

import type { IServiceCategory } from '@/components/blocks/service-search/types';

/*
 * UX4G 3.4 Search & Browse: a search home, results with a 256px filter panel, and a no-results
 * page. The parts it shares with the service directory (cards, rows, filters) are exported.
 *
 * Departures from 3.4: the title of a result is the link to its page, in place of a "View
 * details" menu; fees show the real amount, where 3.4 tags every row "Paid"; there is a
 * delivery time filter, which 3.4 describes but does not draw; and the result count is its own
 * live line, so a new filter is announced without re-reading the page heading.
 */

const FOCUS = 'focus-visible:shadow-focus-ring focus-visible:outline-hidden';

/** The categories of the portal, as a grid of links. */
function ServiceCategoryGrid({
  title = 'Browse by category',
  categories,
}: {
  categories: IServiceCategory[];
  title?: string;
}) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className='flex flex-col gap-4'>
      <SectionTitle id={titleId}>{title}</SectionTitle>
      <ul className='m-0 grid list-none grid-cols-1 gap-4 p-0 min-[360px]:grid-cols-2 lg:grid-cols-4'>
        {categories.map(({ name, href, count, icon }) => (
          <li key={name}>
            <a
              href={href}
              className={cn(
                'bg-neutral-0 hover:border-primary-300 hover:bg-primary-50 mobile:flex-col mobile:items-start flex h-full items-center gap-3 rounded-md border border-neutral-100 p-4 no-underline transition-colors motion-reduce:transition-none',
                FOCUS,
              )}
            >
              <div
                aria-hidden
                className='bg-primary-100 text-primary flex size-10 shrink-0 items-center justify-center rounded-md [&>svg]:size-5'
              >
                {icon}
              </div>
              <div className='flex max-w-full min-w-0 flex-col wrap-break-word'>
                <SubsectionTitle>{name}</SubsectionTitle>
                <Body2 className='text-neutral-700'>{countServices(count)}</Body2>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export { ServiceCategoryGrid };
