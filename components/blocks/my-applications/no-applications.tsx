import { ArrowRight } from 'lucide-react';

import { SectionTitle, SubsectionTitle } from '@/components/blocks/portal-shell/titles';
import { Button } from '@/components/ui/button';
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateMedia,
} from '@/components/ui/empty-state';
import { Link } from '@/components/ui/link';
import { Body2 } from '@/components/ui/typography';

import type { IPopularService } from '@/components/blocks/my-applications/types';

const NO_SERVICES: IPopularService[] = [];

interface INoApplicationsProps {
  /** Services to suggest. */
  popularServices?: IPopularService[];
  /** Where a first application starts. */
  startHref?: string;
}

/** What a citizen sees before the first application. */
function NoApplications({ startHref, popularServices = NO_SERVICES }: INoApplicationsProps) {
  return (
    <>
      <EmptyState className='py-10'>
        <EmptyStateMedia />
        <SectionTitle>No active applications</SectionTitle>
        <EmptyStateDescription className='text-neutral-700'>
          Start your application easily by clicking on the button below
        </EmptyStateDescription>
        {startHref && (
          <EmptyStateActions>
            <Button asChild className='mobile:min-h-11'>
              <a href={startHref}>Start application</a>
            </Button>
          </EmptyStateActions>
        )}
      </EmptyState>
      {popularServices.length > 0 && (
        <section className='flex flex-col gap-4'>
          <SectionTitle>Popular services to get started</SectionTitle>
          <ul
            role='list'
            className='m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] gap-4 p-0'
          >
            {popularServices.map(({ name, description, href }) => (
              <li
                key={name}
                className='bg-neutral-0 m-0 flex flex-col gap-2 rounded-md border border-neutral-200 p-5'
              >
                <SubsectionTitle>{name}</SubsectionTitle>
                <Body2 className='m-0 text-neutral-700'>{description}</Body2>
                <Link
                  href={href}
                  size='s'
                  aria-label={`Start now: ${name}`}
                  suffixIcon={<ArrowRight aria-hidden />}
                  className='mobile:min-h-11 mt-auto'
                >
                  Start now
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

export { NoApplications };
