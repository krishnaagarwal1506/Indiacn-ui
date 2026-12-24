'use client';

import { ChevronRight, Clock, Mic, SlidersHorizontal } from 'lucide-react';
import {
  ChangeEvent,
  ComponentProps,
  FormEvent,
  Fragment,
  MouseEvent,
  ReactNode,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  PageTitle,
  PortalShell,
  SectionTitle,
  SubsectionTitle,
} from '@/components/blocks/portal-shell';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Checkbox,
  CheckboxContent,
  CheckboxField,
  CheckboxGroup,
  CheckboxLabel,
} from '@/components/ui/checkbox';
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
import { FormField } from '@/components/ui/form-field';
import { Label } from '@/components/ui/label';
import { Link } from '@/components/ui/link';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import {
  RadioGroup,
  RadioGroupContent,
  RadioGroupField,
  RadioGroupItem,
  RadioGroupLabel,
} from '@/components/ui/radio-group';
import {
  ResultList,
  ResultListActions,
  ResultListDepartment,
  ResultListHeader,
  ResultListIcon,
  ResultListInfo,
  ResultListItem,
  ResultListMeta,
  ResultListMetaItem,
  ResultListTitle,
} from '@/components/ui/result-list';
import {
  matchesSearch,
  Search,
  SearchActionButton,
  SearchButton,
  type ISearchOption,
} from '@/components/ui/search';
import { Select } from '@/components/ui/select';
import { Tag } from '@/components/ui/tag';
import { Body1, Body2, Label1, Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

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
const ALL_KINDS = 'all';
const DEFAULT_PAGE_SIZE = 10;
/** Up to this many pages, every page number is shown. */
const MAX_PAGE_LINKS = 7;

interface IService {
  id: string;
  name: string;
  department: string;
  /** Page about the service. */
  href: string;
  /** Start of the application. */
  applyHref: string;
  /** Fee in rupees. `0` shows as "Free". */
  fee: number;
  /** Delivery time as people read it, such as "7 days" or "On delivery". */
  time: string;
  /** Delivery time in days for the filter, `0` for the same day. Leave out if it varies. */
  days?: number;
  /** State it is offered in. Leave out for a service offered in every state. */
  state?: string;
  /** Group in the row of chips, such as "Certificates". */
  kind?: string;
  /** What the person gets, such as "₹6,000 a year". Cards show it instead of the time. */
  benefit?: string;
  icon?: ReactNode;
}

interface IServiceCategory {
  name: string;
  href: string;
  /** Number of services in it. */
  count: number;
  icon: ReactNode;
}

type TServiceFee = 'all' | 'free' | 'paid';
type TServiceTime = 'any' | 'same-day' | 'week' | 'month';
type TServiceSort = 'relevance' | 'fastest' | 'fee' | 'name';

interface IServiceFilters {
  /** Selected chip, or `all`. */
  kind: string;
  /** Selected state, or an empty string for all. */
  state: string;
  departments: string[];
  fee: TServiceFee;
  time: TServiceTime;
  sort: TServiceSort;
}

const NO_FILTERS: IServiceFilters = {
  kind: ALL_KINDS,
  state: '',
  departments: [],
  fee: 'all',
  time: 'any',
  sort: 'relevance',
};

const FEE_OPTIONS: { value: TServiceFee; label: string }[] = [
  { value: 'all', label: 'All fees' },
  { value: 'free', label: 'Free only' },
  { value: 'paid', label: 'Paid only' },
];

const TIME_OPTIONS: { value: TServiceTime; label: string }[] = [
  { value: 'any', label: 'Any time' },
  { value: 'same-day', label: 'Same day' },
  { value: 'week', label: 'Within 7 days' },
  { value: 'month', label: 'Within 30 days' },
];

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

const NO_SERVICES: IService[] = [];
const NO_LINKS: { label: string; href: string }[] = [];

/** `Free`, or the amount in rupees. */
const formatFee = (fee: number) => (fee === 0 ? 'Free' : `₹${fee.toLocaleString('en-IN')}`);

/** `1 service`, `5 services`. */
const countServices = (count: number) =>
  `${count.toLocaleString('en-IN')} ${count === 1 ? 'service' : 'services'}`;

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

/** The page numbers to link to. `null` stands for a gap. */
function pageNumbers(page: number, last: number): (number | null)[] {
  if (last <= MAX_PAGE_LINKS) return Array.from({ length: last }, (_, index) => index + 1);
  const shown = [1, page - 1, page, page + 1, last].filter(
    (number, index, all) => number >= 1 && number <= last && all.indexOf(number) === index,
  );
  return shown.flatMap((number, index) =>
    index > 0 && number - shown[index - 1] > 1 ? [null, number] : [number],
  );
}

interface IServiceBreadcrumbProps {
  /** Pages above this one, then this page without an `href`. */
  items: { label: string; href?: string }[];
}

/** Breadcrumb of a service page. */
function ServiceBreadcrumb({ items }: IServiceBreadcrumbProps) {
  return (
    <Breadcrumb className='mb-6'>
      <BreadcrumbList>
        {items.map(({ label, href }, index) => (
          <Fragment key={label}>
            {index > 0 && (
              <BreadcrumbSeparator>
                <ChevronRight className='rtl:rotate-180' />
              </BreadcrumbSeparator>
            )}
            <BreadcrumbItem>
              {href ? (
                <BreadcrumbLink href={href}>{label}</BreadcrumbLink>
              ) : (
                <BreadcrumbPage>{label}</BreadcrumbPage>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

interface IServiceSuggestion {
  id: string;
  label: string;
  /** Department, after the name. */
  detail?: string;
}

interface IServiceSearchBoxProps {
  /** Page that shows the results. The query is sent to it as `?q=`. */
  action: string;
  defaultQuery?: string;
  placeholder?: string;
  /** Services to suggest while the person types. */
  suggestions?: IServiceSuggestion[];
  /** Set to `none` when your server already picked the suggestions for the typed text. */
  suggestionFilter?: 'contains' | 'none';
  /** Called as the person types, to load `suggestions`. */
  onQueryChange?: (query: string) => void;
  /** Handles the search in the page instead of loading `action`. */
  onSearch?: (query: string) => void;
  /** Handles a chosen suggestion. Without it the form is submitted with its name. */
  onSuggestionSelect?: (suggestion: IServiceSuggestion) => void;
  /** Adds a voice search button. */
  onVoiceSearch?: () => void;
  /** Starts with the suggestions showing, when `defaultQuery` is set. */
  defaultOpen?: boolean;
  loading?: boolean;
  icon?: ReactNode;
}

/** The search form of the portal. Works as a plain GET form before JavaScript loads. */
function ServiceSearchBox({
  action,
  defaultQuery = '',
  placeholder = 'Search for a service, scheme or certificate',
  suggestions,
  suggestionFilter = 'contains',
  onQueryChange,
  onSearch,
  onSuggestionSelect,
  onVoiceSearch,
  defaultOpen = false,
  loading,
  icon,
}: IServiceSearchBoxProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(defaultQuery);
  const [open, setOpen] = useState(defaultOpen);
  const [shownDefault, setShownDefault] = useState(defaultQuery);

  // A new results page can arrive without a remount, so follow its query.
  if (defaultQuery !== shownDefault) {
    setShownDefault(defaultQuery);
    setQuery(defaultQuery);
  }

  const options = suggestions?.map(({ id, label, detail }) => ({
    value: id,
    label: detail ? `${label}, ${detail}` : label,
    icon,
  }));
  const matchCount =
    options?.filter(({ label }) => matchesSearch(label, query, suggestionFilter)).length ?? 0;
  const announceCount = open && query.trim() !== '' && matchCount > 0;

  const changeQuery = (next: string) => {
    setQuery(next);
    onQueryChange?.(next);
  };
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => changeQuery(event.target.value);
  const handleClear = () => changeQuery('');
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    setOpen(false);
    if (!onSearch) return;
    event.preventDefault();
    onSearch(query.trim());
  };
  const handleSelect = ({ value }: ISearchOption) => {
    const suggestion = suggestions?.find(({ id }) => id === value);
    if (!suggestion) return;
    setQuery(suggestion.label);
    if (onSuggestionSelect) onSuggestionSelect(suggestion);
    else if (onSearch) onSearch(suggestion.label);
    else if (inputRef.current) {
      // The form reads the field, which React has not updated yet.
      inputRef.current.value = suggestion.label;
      formRef.current?.requestSubmit();
    }
  };

  return (
    <form
      ref={formRef}
      role='search'
      action={action}
      method='get'
      onSubmit={handleSubmit}
      className='w-full'
    >
      <Search
        ref={inputRef}
        name='q'
        size='l'
        autoComplete='off'
        aria-label='Search for a service'
        placeholder={placeholder}
        value={query}
        onChange={handleChange}
        onClear={handleClear}
        options={options}
        filter={suggestionFilter}
        onSelect={handleSelect}
        open={open}
        onOpenChange={setOpen}
        loading={loading}
        actions={
          onVoiceSearch && (
            <SearchActionButton aria-label='Voice search' onClick={onVoiceSearch}>
              <Mic aria-hidden />
            </SearchActionButton>
          )
        }
        trailing={<SearchButton aria-label='Search' className='mobile:w-12' />}
      />
      <div role='status' className='sr-only'>
        {announceCount && `${matchCount} ${matchCount === 1 ? 'suggestion' : 'suggestions'}`}
      </div>
    </form>
  );
}

/** Fee and delivery time, or the benefit of a scheme, on one line. */
function ServiceFacts({ fee, time, benefit }: Pick<IService, 'fee' | 'time' | 'benefit'>) {
  return (
    <Body2 className='text-neutral-700'>
      {formatFee(fee)} <Label1 aria-hidden>·</Label1> {benefit ?? time}
    </Body2>
  );
}

/** Link that starts an application, named after its service. */
function ApplyLink({
  service: { name, applyHref },
  className,
}: {
  service: IService;
  className?: string;
}) {
  return (
    <Button asChild variant='outline' size='s' className={cn('mobile:min-h-11', className)}>
      <a href={applyHref} aria-label={`Apply for ${name}`}>
        Apply
      </a>
    </Button>
  );
}

/** One service as a card: name, department, fee, time and Apply. */
function ServiceCard({ service }: { service: IService }) {
  return (
    <Card className='h-full gap-4 p-4'>
      <div className='flex flex-1 flex-col gap-1'>
        <SubsectionTitle>
          <Link href={service.href} color='neutral' className='text-neutral'>
            {service.name}
          </Link>
        </SubsectionTitle>
        <Body2 className='text-neutral-700'>{service.department}</Body2>
        <ServiceFacts {...service} />
      </div>
      <ApplyLink service={service} className='self-start' />
    </Card>
  );
}

interface IServiceCardSectionProps extends Omit<ComponentProps<'section'>, 'title'> {
  title: string;
  services: IService[];
  description?: string;
}

/** A titled grid of service cards, such as "Popular services". */
function ServiceCardSection({
  className,
  title,
  description,
  services,
  ...props
}: IServiceCardSectionProps) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className={cn('flex flex-col gap-4', className)} {...props}>
      <div className='flex flex-col gap-1'>
        <SectionTitle id={titleId}>{title}</SectionTitle>
        {description && <Body2 className='text-neutral-700'>{description}</Body2>}
      </div>
      <ul className='m-0 grid list-none gap-4 p-0 sm:grid-cols-2 xl:grid-cols-4'>
        {services.map(service => (
          <li key={service.id}>
            <ServiceCard service={service} />
          </li>
        ))}
      </ul>
    </section>
  );
}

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

interface IServicePromo {
  title: string;
  description: string;
  actionLabel: string;
  href: string;
  /** Short line above the title, such as "Featured scheme". */
  eyebrow?: string;
}

interface IServicePageProps {
  /** Replaces the default portal header. */
  header?: ReactNode;
  footer?: ReactNode;
}

interface IServiceSearchHomeProps extends IServicePageProps {
  search: IServiceSearchBoxProps;
  categories: IServiceCategory[];
  popular: IService[];
  title?: string;
  description?: string;
  /** Scheme to promote under the categories. */
  featured?: IServicePromo;
  /** Card at the end of the page, such as an eligibility quiz. */
  help?: IServicePromo;
  /** Sections between the popular services and `help`. */
  children?: ReactNode;
}

/** Start of a service portal: search, categories, a featured scheme and popular services. */
function ServiceSearchHome({
  header,
  footer,
  search,
  categories,
  popular,
  title = 'Find any government service',
  description = 'Search services, schemes and certificates',
  featured,
  help,
  children,
}: IServiceSearchHomeProps) {
  return (
    <PortalShell header={header} footer={footer} mainClassName='flex flex-col gap-10'>
      <div className='mx-auto flex w-full max-w-[50rem] flex-col gap-6 py-4 text-center'>
        <div className='flex flex-col gap-2'>
          <PageTitle>{title}</PageTitle>
          <Body1 className='text-neutral-700'>{description}</Body1>
        </div>
        <ServiceSearchBox {...search} />
      </div>
      <ServiceCategoryGrid categories={categories} />
      {featured && (
        <section className='bg-primary-50 border-primary-100 mobile:p-4 mobile:flex-col mobile:items-start flex items-center justify-between gap-6 rounded-xl border p-6'>
          <div className='flex min-w-0 flex-col gap-2'>
            {featured.eyebrow && (
              <Label2 className='text-neutral-700 uppercase'>{featured.eyebrow}</Label2>
            )}
            <SectionTitle>{featured.title}</SectionTitle>
            <Body2 className='text-neutral-700'>{featured.description}</Body2>
          </div>
          <Button asChild className='mobile:min-h-11 shrink-0'>
            <a href={featured.href}>{featured.actionLabel}</a>
          </Button>
        </section>
      )}
      <ServiceCardSection title='Popular services' services={popular} />
      {children}
      {help && (
        <section className='bg-neutral-0 flex flex-col items-center gap-2 rounded-xl border border-neutral-100 p-6 text-center'>
          <SectionTitle>{help.title}</SectionTitle>
          <Body2 className='text-neutral-700'>{help.description}</Body2>
          <Button asChild variant='outline' className='mobile:min-h-11 mt-2'>
            <a href={help.href}>{help.actionLabel}</a>
          </Button>
        </section>
      )}
    </PortalShell>
  );
}

interface IServiceFilterFieldsProps {
  filters: IServiceFilters;
  states: string[];
  departments: string[];
  onChange: (changes: Partial<IServiceFilters>) => void;
}

interface IFilterRadiosProps<TValue extends string> {
  title: string;
  options: { value: TValue; label: string }[];
  value: TValue;
  onChange: (value: TValue) => void;
}

/** A titled set of radio buttons in the filter panel. */
function FilterRadios<TValue extends string>({
  title,
  options,
  value,
  onChange,
}: IFilterRadiosProps<TValue>) {
  const titleId = useId();
  // Radix gives back a plain string; it is always one of `options`.
  const handleChange = (next: string) => onChange(next as TValue);

  return (
    <div className='flex flex-col gap-3 max-lg:gap-1'>
      <Label1 id={titleId} className='text-neutral'>
        {title}
      </Label1>
      <RadioGroup
        aria-labelledby={titleId}
        value={value}
        onValueChange={handleChange}
        className='max-lg:gap-0'
      >
        {options.map(option => (
          <RadioGroupField key={option.value} className='max-lg:py-3'>
            <RadioGroupItem value={option.value} />
            <RadioGroupContent>
              <RadioGroupLabel>{option.label}</RadioGroupLabel>
            </RadioGroupContent>
          </RadioGroupField>
        ))}
      </RadioGroup>
    </div>
  );
}

/** The filter controls, shown in the sidebar and in the drawer. */
function ServiceFilterFields({
  filters,
  states,
  departments,
  onChange,
}: IServiceFilterFieldsProps) {
  const departmentsId = useId();
  const handleState = (event: ChangeEvent<HTMLSelectElement>) =>
    onChange({ state: event.target.value });
  const handleDepartments = (next: string[]) => onChange({ departments: next });
  const handleFee = (fee: TServiceFee) => onChange({ fee });
  const handleTime = (time: TServiceTime) => onChange({ time });

  return (
    <div className='flex flex-col gap-6'>
      {states.length > 0 && (
        <FormField label='State'>
          <Select value={filters.state} onChange={handleState}>
            <option value=''>All states</option>
            {states.map(state => (
              <option key={state}>{state}</option>
            ))}
          </Select>
        </FormField>
      )}
      {departments.length > 1 && (
        <div className='flex flex-col gap-3 max-lg:gap-1'>
          <Label1 id={departmentsId} className='text-neutral'>
            Department
          </Label1>
          <CheckboxGroup
            aria-labelledby={departmentsId}
            value={filters.departments}
            onValueChange={handleDepartments}
            className='max-lg:gap-0'
          >
            {departments.map(department => (
              <CheckboxField key={department} className='max-lg:py-3'>
                <Checkbox value={department} />
                <CheckboxContent>
                  <CheckboxLabel>{department}</CheckboxLabel>
                </CheckboxContent>
              </CheckboxField>
            ))}
          </CheckboxGroup>
        </div>
      )}
      <FilterRadios title='Fee' options={FEE_OPTIONS} value={filters.fee} onChange={handleFee} />
      <FilterRadios
        title='Delivery time'
        options={TIME_OPTIONS}
        value={filters.time}
        onChange={handleTime}
      />
    </div>
  );
}

/** One service as a row of the results. */
function ServiceRow({ service }: { service: IService }) {
  const { name, department, href, fee, time, icon } = service;
  return (
    <ResultListItem>
      <ResultListHeader>
        {icon && <ResultListIcon>{icon}</ResultListIcon>}
        <ResultListInfo>
          <ResultListTitle>
            <Link href={href} color='neutral' className='text-neutral'>
              {name}
            </Link>
          </ResultListTitle>
          <ResultListDepartment>{department}</ResultListDepartment>
        </ResultListInfo>
        <ResultListMeta layout='inline'>
          <Tag size='s' color={fee === 0 ? 'success' : 'neutral'}>
            {formatFee(fee)}
          </Tag>
          <ResultListMetaItem>
            <Clock aria-hidden />
            {time}
          </ResultListMetaItem>
        </ResultListMeta>
        <ResultListActions>
          <ApplyLink service={service} />
        </ResultListActions>
      </ResultListHeader>
    </ResultListItem>
  );
}

interface IServicePaginationProps {
  page: number;
  last: number;
  getPageHref: (page: number) => string;
  onPageChange: (page: number) => void;
}

/** Links to the pages of the results. Small screens show "Page 2 of 5" between the arrows. */
function ServicePagination({ page, last, getPageHref, onPageChange }: IServicePaginationProps) {
  const handleClick = (next: number, event: MouseEvent<HTMLAnchorElement>) => {
    // Let the browser open a new tab or window.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (next >= 1 && next <= last) onPageChange(next);
  };
  const linkProps = (next: number) => ({
    href: next >= 1 && next <= last ? getPageHref(next) : undefined,
    onClick: handleClick.bind(null, next),
  });

  return (
    <Pagination size='lg' aria-label='Pages of results'>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            disabled={page === 1}
            className='mobile:h-11 h-10'
            {...linkProps(page - 1)}
          />
        </PaginationItem>
        {pageNumbers(page, last).map((number, index) => (
          <PaginationItem key={number ?? `gap-${index}`} className='mobile:hidden'>
            {number === null ? (
              <PaginationEllipsis />
            ) : (
              <PaginationLink
                isActive={number === page}
                aria-label={`Page ${number}`}
                {...linkProps(number)}
              >
                {number}
              </PaginationLink>
            )}
          </PaginationItem>
        ))}
        <PaginationItem className='mobile:flex hidden px-2'>
          <Body2 className='text-neutral-700'>{`Page ${page} of ${last}`}</Body2>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext
            disabled={page === last}
            className='mobile:h-11 h-10'
            {...linkProps(page + 1)}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

interface IServiceResultsProps {
  /** Every service to filter and page through. */
  services: IService[];
  /** Words the person searched for, added to the announced count. */
  query?: string;
  /** Filters in effect. Leave out to let the list keep them. */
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

/** Default address of a page of results. */
const defaultPageHref = (page: number) => `?page=${page}`;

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
  getPageHref = defaultPageHref,
}: IServiceResultsProps) {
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
              getPageHref={getPageHref}
              onPageChange={handlePage}
            />
          )}
        </section>
      </div>
    </div>
  );
}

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
          <ServiceResults {...results} services={services} query={query} />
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

export type {
  IService,
  IServiceCategory,
  IServiceFilters,
  IServicePageProps,
  IServicePromo,
  IServiceResultsProps,
  IServiceSearchBoxProps,
  IServiceSearchHomeProps,
  IServiceSearchResultsProps,
  IServiceSuggestion,
};
export {
  countServices,
  filterServices,
  formatFee,
  ServiceBreadcrumb,
  ServiceCard,
  ServiceCardSection,
  ServiceCategoryGrid,
  ServiceResults,
  ServiceSearchBox,
  ServiceSearchHome,
  ServiceSearchResults,
};
