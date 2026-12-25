import { PortalShell } from '@/components/blocks/portal-shell/portal-shell';
import { PageTitle } from '@/components/blocks/portal-shell/titles';
import { ServiceCardSection } from '@/components/blocks/service-search/service-card';
import {
  type IServiceResultsProps,
  ServiceResults,
} from '@/components/blocks/service-search/service-results';
import {
  type IServiceSearchBoxProps,
  ServiceSearchBox,
} from '@/components/blocks/service-search/service-search-box';
import { Button } from '@/components/ui/button';
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateMedia,
} from '@/components/ui/empty-state';
import { Link } from '@/components/ui/link';
import { Body1 } from '@/components/ui/typography';

import type { IService, IServicePageProps } from '@/components/blocks/service-search/types';

const NO_SERVICES: IService[] = [];

const NO_LINKS: { label: string; href: string }[] = [];

interface IServiceSearchResultsProps
  extends IServicePageProps,
    Omit<IServiceResultsProps, 'query'> {
  /** Words the person searched for. */
  query: string;
  search: Omit<IServiceSearchBoxProps, 'defaultQuery'>;
  /** Page that lists every service, offered when nothing was found. */
  browseHref: string;
  /** Close matches, offered when nothing was found. */
  didYouMean?: { label: string; href: string }[];
  /** Services to offer when nothing was found. */
  popular?: IService[];
}

/** Results of a search with filters, or ways to go on when `services` is empty. */
function ServiceSearchResults({
  header,
  footer,
  query,
  search,
  services,
  browseHref,
  didYouMean = NO_LINKS,
  popular = NO_SERVICES,
  ...results
}: IServiceSearchResultsProps) {
  return (
    <PortalShell header={header} footer={footer} mainClassName='flex flex-col gap-8'>
      <div className='mx-auto w-full max-w-[50rem]'>
        <ServiceSearchBox {...search} defaultQuery={query} />
      </div>
      {services.length > 0 ? (
        <>
          <PageTitle className='wrap-anywhere'>{`Results for “${query}”`}</PageTitle>
          {/* A new search starts without the filters and page of the last one. */}
          <ServiceResults key={query} {...results} services={services} query={query} />
        </>
      ) : (
        <>
          <EmptyState className='py-6'>
            <EmptyStateMedia className='mb-2' />
            <div role='status' className='max-w-full'>
              <PageTitle className='wrap-anywhere'>{`No services found for “${query}”`}</PageTitle>
            </div>
            <EmptyStateDescription>
              Check the spelling, or try a shorter or more common word.
            </EmptyStateDescription>
            {didYouMean.length > 0 && (
              <div className='flex flex-wrap items-center justify-center gap-x-4 gap-y-1'>
                <Body1 className='text-neutral-700'>Did you mean:</Body1>
                {didYouMean.map(({ label, href }) => (
                  <Link key={href} href={href} underline='always' className='mobile:py-2.5'>
                    {label}
                  </Link>
                ))}
              </div>
            )}
            <EmptyStateActions>
              <Button asChild className='mobile:min-h-11'>
                <a href={browseHref}>Browse all services</a>
              </Button>
            </EmptyStateActions>
          </EmptyState>
          {popular.length > 0 && <ServiceCardSection title='Popular services' services={popular} />}
        </>
      )}
    </PortalShell>
  );
}

export type { IServiceSearchResultsProps };
export { ServiceSearchResults };
