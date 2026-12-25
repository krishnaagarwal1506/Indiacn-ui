'use client';

import { SlidersHorizontal } from 'lucide-react';
import { ChangeEvent, useId, useMemo, useRef, useState } from 'react';

import { SectionTitle, SubsectionTitle } from '@/components/blocks/portal-shell/titles';
import { ServiceFilterFields } from '@/components/blocks/service-search/service-filter-fields';
import { ServicePagination } from '@/components/blocks/service-search/service-pagination';
import { ServiceRow } from '@/components/blocks/service-search/service-row';
import { countServices } from '@/components/blocks/service-search/utils';
import { Button } from '@/components/ui/button';
import { Chip, ChipGroup } from '@/components/ui/chip';
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateMedia,
} from '@/components/ui/empty-state';
import { Label } from '@/components/ui/label';
import { ResultList } from '@/components/ui/result-list';
import { Select } from '@/components/ui/select';
import { Label1 } from '@/components/ui/typography';

import type {
  IService,
  IServiceFilters,
  TServiceSort,
  TServiceTime,
} from '@/components/blocks/service-search/types';

const ALL_KINDS = 'all';

const DEFAULT_PAGE_SIZE = 10;

const NO_FILTERS: IServiceFilters = {
  kind: ALL_KINDS,
  state: '',
  departments: [],
  fee: 'all',
  time: 'any',
  sort: 'relevance',
};

const TIME_LIMITS: Record<TServiceTime, number> = {
  any: Infinity,
  'same-day': 0,
  week: 7,
  month: 30,
};

const SORT_OPTIONS: { value: TServiceSort; label: string }[] = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'fastest', label: 'Fastest first' },
  { value: 'fee', label: 'Lowest fee first' },
  { value: 'name', label: 'Name (A to Z)' },
];

const SORTERS: Record<TServiceSort, ((a: IService, b: IService) => number) | null> = {
  relevance: null,
  fastest: (a, b) => (a.days ?? Number.MAX_VALUE) - (b.days ?? Number.MAX_VALUE),
  fee: (a, b) => a.fee - b.fee,
  name: (a, b) => a.name.localeCompare(b.name),
};

/** The services that pass every filter, in the chosen order. */
function filterServices(services: IService[], filters: IServiceFilters): IService[] {
  const matches = services.filter(({ kind, state, department, fee, days }) => {
    if (filters.kind !== ALL_KINDS && kind !== filters.kind) return false;
    if (filters.state && state && state !== filters.state) return false;
    if (filters.departments.length > 0 && !filters.departments.includes(department)) return false;
    if (filters.fee !== 'all' && (fee === 0) !== (filters.fee === 'free')) return false;
    return filters.time === 'any' || (days ?? Infinity) <= TIME_LIMITS[filters.time];
  });
  const sorter = SORTERS[filters.sort];
  return sorter ? [...matches].sort(sorter) : matches;
}

/** Distinct values in the order they first appear. */
const distinct = (values: (string | undefined)[]) => [
  ...new Set(values.filter((value): value is string => Boolean(value))),
];

interface IServiceResultsProps {
  /** Every service to filter and page through. */
  services: IService[];
  /** Words the person searched for, added to the announced count. */
  query?: string;
  /** Filters in effect. Leave out to let the list keep them. Reset them yourself on a new search. */
  filters?: IServiceFilters;
  /** Filters to start with. */
  defaultFilters?: Partial<IServiceFilters>;
  /** Called with every change, for example to keep the filters in the URL. */
  onFiltersChange?: (filters: IServiceFilters) => void;
  pageSize?: number;
  defaultPage?: number;
  /** Address of a page of results, for links opened in a new tab. */
  getPageHref?: (page: number) => string;
}

/** Default address of a page of results. Keeps the search, which the form sends as `q`. */
const defaultPageHref = (page: number, query?: string) =>
  `?${new URLSearchParams({ ...(query && { q: query }), page: String(page) })}`;

/**
 * A list of services with chips, filters, sorting and pages. The filters sit in a sidebar from
 * 1024px and in a drawer below it. A change of the count is announced politely.
 */
function ServiceResults({
  services,
  query,
  filters: filtersProp,
  defaultFilters,
  onFiltersChange,
  pageSize = DEFAULT_PAGE_SIZE,
  defaultPage = 1,
  getPageHref,
}: IServiceResultsProps) {
  const pageHref = getPageHref ?? ((to: number) => defaultPageHref(to, query));
  const sectionRef = useRef<HTMLElement>(null);
  const headingId = useId();
  const sortId = useId();
  const [ownFilters, setOwnFilters] = useState<IServiceFilters>({
    ...NO_FILTERS,
    ...defaultFilters,
  });
  const [chosenPage, setChosenPage] = useState(defaultPage);
  const filters = filtersProp ?? ownFilters;

  const facets = useMemo(
    () => ({
      kinds: distinct(services.map(({ kind }) => kind)),
      states: distinct(services.map(({ state }) => state)).sort(),
      departments: distinct(services.map(({ department }) => department)),
    }),
    [services],
  );
  // Chip counts follow the other filters, so each says what choosing it would show.
  const anyKind = filterServices(services, { ...filters, kind: ALL_KINDS });
  const results = filterServices(services, filters);
  const last = Math.max(1, Math.ceil(results.length / pageSize));
  const page = Math.min(Math.max(chosenPage, 1), last);
  const shown = results.slice((page - 1) * pageSize, page * pageSize);
  const activeCount =
    filters.departments.length +
    [filters.state !== '', filters.fee !== 'all', filters.time !== 'any'].filter(Boolean).length;

  const update = (changes: Partial<IServiceFilters>) => {
    const next = { ...filters, ...changes };
    if (!filtersProp) setOwnFilters(next);
    setChosenPage(1);
    onFiltersChange?.(next);
  };
  const handleKind = (kind: string) => update({ kind });
  const handleSort = (event: ChangeEvent<HTMLSelectElement>) =>
    update({ sort: event.target.value as TServiceSort });
  const handleClear = () => update({ ...NO_FILTERS, kind: filters.kind, sort: filters.sort });
  const focusHeading = () =>
    // Wait for the new page, so its number is read.
    requestAnimationFrame(() => sectionRef.current?.querySelector('h2')?.focus());
  const handleReset = () => {
    update({ ...NO_FILTERS, sort: filters.sort });
    // The button that was pressed is gone once there are results.
    focusHeading();
  };
  const handlePage = (next: number) => {
    setChosenPage(next);
    focusHeading();
  };

  const fields = (
    <ServiceFilterFields
      filters={filters}
      states={facets.states}
      departments={facets.departments}
      onChange={update}
    />
  );
  const found = `${countServices(results.length)} found${query ? ` for “${query}”` : ''}`;

  return (
    <div className='flex flex-col gap-6'>
      {facets.kinds.length > 1 && (
        <ChipGroup
          type='choice'
          layout='scroll'
          aria-label='Type of service'
          value={filters.kind}
          onValueChange={handleKind}
          className='gap-2'
        >
          {[ALL_KINDS, ...facets.kinds].map(kind => (
            <Chip key={kind} value={kind} className='max-lg:min-h-11 max-lg:px-3'>
              {kind === ALL_KINDS
                ? `All · ${anyKind.length}`
                : `${kind} · ${anyKind.filter(service => service.kind === kind).length}`}
            </Chip>
          ))}
        </ChipGroup>
      )}
      <div className='grid items-start gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]'>
        <aside
          aria-label='Filters'
          className='bg-neutral-0 hidden rounded-md border border-neutral-100 p-4 lg:block'
        >
          <div className='mb-4 flex items-center justify-between gap-2'>
            <SectionTitle>Filters</SectionTitle>
            <Button variant='text' size='s' onClick={handleClear}>
              Clear all
            </Button>
          </div>
          {fields}
        </aside>
        <section
          ref={sectionRef}
          aria-labelledby={headingId}
          className='relative flex min-w-0 flex-col gap-4'
        >
          <SectionTitle id={headingId} tabIndex={-1} className='sr-only'>
            {last > 1 ? `Services, page ${page} of ${last}` : 'Services'}
          </SectionTitle>
          <div className='flex flex-wrap items-center justify-between gap-x-4 gap-y-3'>
            {/* `aria-live` is explicit so the count is still announced behind the open drawer. */}
            <div role='status' aria-live='polite' className='min-w-0'>
              <Label1 className='text-neutral wrap-anywhere'>{found}</Label1>
            </div>
            <div className='mobile:w-full flex flex-wrap items-center justify-between gap-3'>
              <Drawer>
                <DrawerTrigger asChild>
                  <Button
                    variant='outline'
                    color='neutral'
                    className='min-h-11 lg:hidden'
                    prefixIcon={<SlidersHorizontal aria-hidden />}
                  >
                    {activeCount > 0 ? `Filters (${activeCount})` : 'Filters'}
                  </Button>
                </DrawerTrigger>
                <DrawerContent side='left'>
                  <DrawerHeader closeLabel='Close filters'>
                    <DrawerTitle>Filters</DrawerTitle>
                    <DrawerDescription className='sr-only'>
                      The list changes as you choose.
                    </DrawerDescription>
                  </DrawerHeader>
                  <DrawerBody>{fields}</DrawerBody>
                  <DrawerFooter className='flex-wrap justify-between'>
                    <Button variant='text' className='min-h-11' onClick={handleClear}>
                      Clear all
                    </Button>
                    <DrawerClose asChild>
                      <Button className='min-h-11'>{`Show ${countServices(results.length)}`}</Button>
                    </DrawerClose>
                  </DrawerFooter>
                </DrawerContent>
              </Drawer>
              <div className='flex items-center gap-2'>
                <Label htmlFor={sortId} className='whitespace-nowrap'>
                  Sort by
                </Label>
                <Select id={sortId} value={filters.sort} onChange={handleSort}>
                  {SORT_OPTIONS.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          </div>
          {results.length > 0 ? (
            <ResultList
              aria-labelledby={headingId}
              className='overflow-hidden rounded-md border border-neutral-100 [&>li:last-child]:border-b-0'
            >
              {shown.map(service => (
                <ServiceRow key={service.id} service={service} />
              ))}
            </ResultList>
          ) : (
            <EmptyState className='bg-neutral-0 rounded-md border border-neutral-100 px-4 py-12'>
              <EmptyStateMedia />
              <SubsectionTitle>No services match these filters</SubsectionTitle>
              <EmptyStateDescription>Remove a filter to see more services.</EmptyStateDescription>
              <EmptyStateActions>
                <Button variant='outline' className='mobile:min-h-11' onClick={handleReset}>
                  Clear filters
                </Button>
              </EmptyStateActions>
            </EmptyState>
          )}
          {last > 1 && (
            <ServicePagination
              page={page}
              last={last}
              getPageHref={pageHref}
              onPageChange={handlePage}
            />
          )}
        </section>
      </div>
    </div>
  );
}

export type { IServiceResultsProps };
export { ServiceResults, filterServices };
