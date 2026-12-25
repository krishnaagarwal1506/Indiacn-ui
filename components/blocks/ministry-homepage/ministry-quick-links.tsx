'use client';

import { ArrowRight } from 'lucide-react';
import { useId } from 'react';

import { SectionTitle, SubsectionTitle } from '@/components/blocks/portal-shell/titles';
import { Card } from '@/components/ui/card';
import { Link } from '@/components/ui/link';
import { Body2 } from '@/components/ui/typography';

import type { IMinistryQuickLink } from '@/components/blocks/ministry-homepage/types';

/** Cards that lead to other parts of the site, such as jobs and tenders. */
function MinistryQuickLinks({ links, title }: { links: IMinistryQuickLink[]; title: string }) {
  const id = useId();

  return (
    <section aria-labelledby={id} className='bg-neutral-0'>
      <div className='mobile:px-4 mobile:py-8 mx-auto flex max-w-[75rem] flex-col gap-6 px-6 py-12'>
        <SectionTitle id={id} className='text-2xl leading-8'>
          {title}
        </SectionTitle>
        <ul role='list' className='grid gap-4 md:grid-cols-3'>
          {links.map(({ title: linkTitle, description, href, linkLabel }) => (
            <li key={linkTitle}>
              <Card className='h-full gap-2 p-6'>
                <SubsectionTitle>{linkTitle}</SubsectionTitle>
                <Body2 className='text-neutral-700'>{description}</Body2>
                <Link
                  href={href}
                  size='s'
                  suffixIcon={<ArrowRight aria-hidden />}
                  className='mobile:min-h-11 mt-auto'
                >
                  {linkLabel}
                </Link>
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export { MinistryQuickLinks };
