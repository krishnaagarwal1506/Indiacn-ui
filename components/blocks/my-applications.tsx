'use client';

import { ArrowRight, Check, Download, FileText } from 'lucide-react';
import { ChangeEvent, ReactNode, useCallback, useRef, useState } from 'react';

import {
  DashboardShell,
  type IDashboardShellProps,
  PageTitle,
  SectionTitle,
  SubsectionTitle,
} from '@/components/blocks/portal-shell';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox, CheckboxField, CheckboxLabel } from '@/components/ui/checkbox';
import { Chip, ChipGroup } from '@/components/ui/chip';
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateMedia,
} from '@/components/ui/empty-state';
import { Link } from '@/components/ui/link';
import {
  ResultList,
  ResultListActions,
  ResultListDepartment,
  ResultListDetail,
  ResultListDetails,
  ResultListHeader,
  ResultListIcon,
  ResultListId,
  ResultListInfo,
  ResultListItem,
  ResultListMeta,
  ResultListMetaItem,
  ResultListRow,
  ResultListTitle,
  ResultListToggle,
} from '@/components/ui/result-list';
import { Search } from '@/components/ui/search';
import { SlaBadge, type TSlaStatus } from '@/components/ui/sla-progress';
import { StatCard, StatCardGroup } from '@/components/ui/stat-card';
import { Tag } from '@/components/ui/tag';
import { Body2, Label1 } from '@/components/ui/typography';

type TApplicationStatus = 'active' | 'needs-action' | 'completed' | 'rejected';
type TApplicationFilter = 'all' | TApplicationStatus;

interface ICitizenApplication {
  /** Reference number. Must be unique. */
  id: string;
  service: string;
  department: string;
  status: TApplicationStatus;
  /** 20px icon of the service. */
  icon?: ReactNode;
  /** Time left against the service limit, for an open application. */
  sla?: { label: string; statusLabel: string; status: TSlaStatus };
  /** Already formatted, such as "10 Apr 2026". */
  lastUpdated?: string;
  /** Dates of the certificate, once it is issued. */
  issued?: { on: string; validTill?: string };
  /** Shown when the row is opened. */
  details?: { label: string; value: ReactNode }[];
  /** What the citizen can do now, such as "Upload document". Shown with the details. */
  action?: { label: string; actionLabel: string; href: string };
  /** Adds a Track link. */
  trackHref?: string;
  /** Adds a Download link. */
  downloadHref?: string;
  /** Start with the details open. */
  defaultOpen?: boolean;
}

interface IPopularService {
  name: string;
  description: string;
  href: string;
}

/** Return an error to show it to the person. A rejected promise shows a general message. */
type TActionResult = void | { error: string };

const NO_IDS: string[] = [];
const NO_SERVICES: IPopularService[] = [];
const GENERIC_ERROR = 'Something went wrong. Please try again.';

const FILTERS: { value: TApplicationFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'needs-action', label: 'Needs action' },
  { value: 'completed', label: 'Completed' },
  { value: 'rejected', label: 'Rejected' },
];

/** Whether the service, reference or department contains the typed text. */
function matchesQuery({ service, id, department }: ICitizenApplication, query: string) {
  const needle = query.trim().toLowerCase();
  return [service, id, department].some(text => text.toLowerCase().includes(needle));
}

interface IApplicationRowProps {
  application: ICitizenApplication;
  selecting: boolean;
  selected: boolean;
  onSelectedChange: (id: string, selected: boolean) => void;
}

/** One application, with its status, action and details. */
function ApplicationRow({
  application,
  selecting,
  selected,
  onSelectedChange,
}: IApplicationRowProps) {
  const { id, service, department, icon, sla, lastUpdated, issued, details, action } = application;
  const handleCheckedChange = useCallback(
    (next: boolean | 'indeterminate') => onSelectedChange(id, next === true),
    [id, onSelectedChange],
  );
  const hasDetails = Boolean(details?.length || action);

  return (
    <ResultListItem defaultOpen={application.defaultOpen}>
      <ResultListHeader>
        {selecting && (
          <Checkbox
            checked={selected}
            onCheckedChange={handleCheckedChange}
            aria-label={`Select ${service}, ${id}`}
            className='mobile:after:absolute mobile:after:-inset-2.5'
          />
        )}
        <ResultListIcon color={issued ? 'warning' : 'primary'}>
          {icon ?? <FileText />}
        </ResultListIcon>
        <ResultListInfo>
          <ResultListRow>
            <ResultListId>{id}</ResultListId>
            <ResultListDepartment>{department}</ResultListDepartment>
          </ResultListRow>
          <ResultListRow>
            <ResultListTitle>{service}</ResultListTitle>
            {issued && (
              <Tag variant='filled' color='success' size='s'>
                <Check aria-hidden />
                Issued
              </Tag>
            )}
            {application.status === 'rejected' && (
              <Tag color='error' size='s'>
                Rejected
              </Tag>
            )}
          </ResultListRow>
        </ResultListInfo>
        <ResultListMeta>
          {sla && <SlaBadge {...sla} />}
          {issued && <ResultListMetaItem>Issued: {issued.on}</ResultListMetaItem>}
          {issued?.validTill && (
            <ResultListMetaItem>Valid till: {issued.validTill}</ResultListMetaItem>
          )}
          {!issued && lastUpdated && (
            <ResultListMetaItem>Last updated: {lastUpdated}</ResultListMetaItem>
          )}
        </ResultListMeta>
        <ResultListActions>
          {application.trackHref && (
            <Button asChild size='s' variant='outline' color='neutral' className='mobile:min-h-11'>
              <a href={application.trackHref} aria-label={`Track ${service}, ${id}`}>
                Track
              </a>
            </Button>
          )}
          {application.downloadHref && (
            <Button
              asChild
              size='s'
              variant='outline'
              color='neutral'
              prefixIcon={<Download aria-hidden />}
              className='mobile:min-h-11'
            >
              <a href={application.downloadHref} aria-label={`Download ${service}, ${id}`}>
                Download
              </a>
            </Button>
          )}
          {hasDetails && <ResultListToggle className='mobile:size-11' />}
        </ResultListActions>
      </ResultListHeader>
      {hasDetails && (
        <ResultListDetails>
          {details?.map(({ label, value }) => (
            <ResultListDetail key={label} label={label}>
              {value}
            </ResultListDetail>
          ))}
          {action && (
            <ResultListDetail label={action.label}>
              <Link
                href={action.href}
                size='s'
                suffixIcon={<ArrowRight aria-hidden />}
                className='mobile:min-h-11'
              >
                {action.actionLabel}
              </Link>
            </ResultListDetail>
          )}
        </ResultListDetails>
      )}
    </ResultListItem>
  );
}

interface IBulkBarProps {
  selectedIds: string[];
  /** Selected applications that the filter or search hides. */
  hiddenCount: number;
  onClear: () => void;
  onDownload?: (ids: string[]) => TActionResult | Promise<TActionResult>;
  onTrack?: (ids: string[]) => TActionResult | Promise<TActionResult>;
}

/** The count of selected applications and what can be done with them. */
function BulkBar({ selectedIds, hiddenCount, onClear, onDownload, onTrack }: IBulkBarProps) {
  const [pending, setPending] = useState<'download' | 'track' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const none = selectedIds.length === 0;

  const run = async (
    name: 'download' | 'track',
    action: (ids: string[]) => TActionResult | Promise<TActionResult>,
  ) => {
    setPending(name);
    setError(null);
    try {
      const result = await action(selectedIds);
      if (result) setError(result.error);
    } catch {
      setError(GENERIC_ERROR);
    }
    setPending(null);
  };

  const handleDownload = () => onDownload && run('download', onDownload);
  const handleTrack = () => onTrack && run('track', onTrack);

  return (
    <div className='flex flex-col gap-3'>
      <div className='bg-primary-100 border-primary flex flex-wrap items-center gap-3 rounded-md border px-5 py-3'>
        <div role='status' className='me-auto'>
          <Label1 className='text-neutral text-base leading-5 font-semibold'>
            {selectedIds.length} selected
          </Label1>
          {hiddenCount > 0 && (
            <Body2 className='text-neutral m-0'>{hiddenCount} not shown by the filter</Body2>
          )}
        </div>
        <Button variant='text' onClick={onClear} className='mobile:min-h-11'>
          Clear selection
        </Button>
        {onDownload && (
          <Button
            variant='outline'
            onClick={handleDownload}
            loading={pending === 'download'}
            disabled={none || pending === 'track'}
            className='mobile:min-h-11 mobile:flex-1'
          >
            Download all
          </Button>
        )}
        {onTrack && (
          <Button
            onClick={handleTrack}
            loading={pending === 'track'}
            disabled={none || pending === 'download'}
            className='mobile:min-h-11 mobile:flex-1'
          >
            Track together
          </Button>
        )}
      </div>
      {error && (
        <Alert status='error' type='system' live className='rounded-md'>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}

interface INoApplicationsProps {
  popularServices: IPopularService[];
  startHref?: string;
}

/** What a citizen sees before the first application. */
function NoApplications({ startHref, popularServices }: INoApplicationsProps) {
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

interface IMyApplicationsProps extends Omit<IDashboardShellProps, 'children' | 'title'> {
  applications: ICitizenApplication[];
  /** The page heading, such as a greeting. */
  title?: string;
  /** Services to suggest while there are no applications. */
  popularServices?: IPopularService[];
  /** Where a first application starts. */
  startHref?: string;
  defaultFilter?: TApplicationFilter;
  /** Opens the page in selection mode with these applications selected. */
  defaultSelectedIds?: string[];
  /** Adds "Download all" to the selection bar. */
  onDownload?: (ids: string[]) => TActionResult | Promise<TActionResult>;
  /** Adds "Track together" to the selection bar. */
  onTrack?: (ids: string[]) => TActionResult | Promise<TActionResult>;
}

/** A citizen's applications: totals, filters, search, bulk selection and rows that open. */
function MyApplications({
  applications,
  title = 'My applications',
  popularServices = NO_SERVICES,
  startHref,
  defaultFilter = 'all',
  defaultSelectedIds,
  onDownload,
  onTrack,
  ...shell
}: IMyApplicationsProps) {
  const [filter, setFilter] = useState<TApplicationFilter>(defaultFilter);
  const [query, setQuery] = useState('');
  const [selecting, setSelecting] = useState(defaultSelectedIds !== undefined);
  const [selection, setSelection] = useState(defaultSelectedIds ?? NO_IDS);
  const countRef = useRef<HTMLDivElement>(null);

  const countOf = (value: TApplicationFilter) =>
    value === 'all'
      ? applications.length
      : applications.filter(({ status }) => status === value).length;

  const shown = applications.filter(
    application =>
      (filter === 'all' || application.status === filter) && matchesQuery(application, query),
  );
  // Leaves out applications that are gone from the list since they were selected.
  const selectedIds = applications.filter(({ id }) => selection.includes(id)).map(({ id }) => id);
  const shownSelected = shown.filter(({ id }) => selectedIds.includes(id)).length;
  const allShown = shown.length > 0 && shownSelected === shown.length;

  const handleFilter = useCallback((value: string) => setFilter(value as TApplicationFilter), []);
  const handleQuery = (event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value);
  const handleQueryClear = () => setQuery('');

  const handleReset = () => {
    setFilter('all');
    setQuery('');
    // The button goes away with the empty message, so focus moves to the new count.
    countRef.current?.focus();
  };

  const handleSelecting = () => {
    setSelecting(!selecting);
    setSelection(NO_IDS);
  };

  const handleSelected = useCallback(
    (id: string, selected: boolean) =>
      setSelection(ids => (selected ? [...ids, id] : ids.filter(other => other !== id))),
    [],
  );

  const handleClear = () => setSelection(NO_IDS);

  const handleSelectShown = (next: boolean | 'indeterminate') => {
    const ids = shown.map(({ id }) => id);
    const others = selectedIds.filter(id => !ids.includes(id));
    setSelection(next === true ? [...others, ...ids] : others);
  };

  const isEmpty = applications.length === 0;
  const description = isEmpty
    ? "You haven't started any applications yet"
    : selecting
      ? 'Select multiple applications to download or track together'
      : "Here's an overview of your applications";

  return (
    <DashboardShell {...shell}>
      <div className='flex flex-col gap-1'>
        <PageTitle>{title}</PageTitle>
        <Body2 className='m-0 text-neutral-700'>{description}</Body2>
      </div>
      {isEmpty ? (
        <NoApplications startHref={startHref} popularServices={popularServices} />
      ) : (
        <>
          <StatCardGroup aria-label='Totals'>
            <StatCard value={countOf('active')} label='Active' />
            <StatCard
              value={countOf('needs-action')}
              label='Needs attention'
              attention={countOf('needs-action') > 0}
            />
            <StatCard value={countOf('completed')} label='Completed' />
            <StatCard value={applications.length} label='Total' />
          </StatCardGroup>
          <section className='flex flex-col gap-4'>
            <div className='flex flex-wrap items-center justify-between gap-3'>
              <SectionTitle>Your applications</SectionTitle>
              {(onDownload || onTrack) && (
                <Button
                  size='s'
                  variant='outline'
                  onClick={handleSelecting}
                  className='mobile:min-h-11'
                >
                  {selecting ? 'Stop selecting' : 'Select several'}
                </Button>
              )}
            </div>
            <ChipGroup
              type='choice'
              value={filter}
              onValueChange={handleFilter}
              aria-label='Filter by status'
              className='gap-3'
            >
              {FILTERS.map(({ value, label }) => (
                <Chip key={value} value={value} count={countOf(value)} className='mobile:min-h-11'>
                  {label}
                </Chip>
              ))}
            </ChipGroup>
            <Search
              label='Search for applications'
              placeholder='Service, reference number or department'
              value={query}
              onChange={handleQuery}
              onClear={handleQueryClear}
              containerClassName='mobile:h-12'
            />
            {selecting && (
              <BulkBar
                selectedIds={selectedIds}
                hiddenCount={selectedIds.length - shownSelected}
                onClear={handleClear}
                onDownload={onDownload}
                onTrack={onTrack}
              />
            )}
            <div className='flex flex-wrap items-center justify-between gap-3'>
              {selecting && shown.length > 0 && (
                <CheckboxField className='mobile:min-h-11 w-fit items-center'>
                  <Checkbox
                    checked={allShown || (shownSelected > 0 && 'indeterminate')}
                    onCheckedChange={handleSelectShown}
                  />
                  <CheckboxLabel>Select all shown</CheckboxLabel>
                </CheckboxField>
              )}
              <div
                ref={countRef}
                role='status'
                tabIndex={-1}
                className='text-sm text-neutral-700 outline-none'
              >
                Showing {shown.length} of {applications.length} applications
              </div>
            </div>
            {shown.length > 0 ? (
              <ResultList
                aria-label='Your applications'
                className='overflow-hidden rounded-md border border-neutral-200 [&>li:last-child]:border-b-0'
              >
                {shown.map(application => (
                  <ApplicationRow
                    key={application.id}
                    application={application}
                    selecting={selecting}
                    selected={selectedIds.includes(application.id)}
                    onSelectedChange={handleSelected}
                  />
                ))}
              </ResultList>
            ) : (
              <EmptyState className='py-10'>
                <EmptyStateMedia />
                <SubsectionTitle>No applications match</SubsectionTitle>
                <EmptyStateDescription className='text-neutral-700'>
                  Try another word or filter, or show the full list.
                </EmptyStateDescription>
                <EmptyStateActions>
                  <Button variant='outline' onClick={handleReset} className='mobile:min-h-11'>
                    Show all applications
                  </Button>
                </EmptyStateActions>
              </EmptyState>
            )}
          </section>
        </>
      )}
    </DashboardShell>
  );
}

export type {
  ICitizenApplication,
  IMyApplicationsProps,
  IPopularService,
  TApplicationFilter,
  TApplicationStatus,
};

export { MyApplications };
