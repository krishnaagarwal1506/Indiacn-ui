'use client';

import { ChangeEvent, useCallback, useRef, useState } from 'react';

import { ApplicationRow } from '@/components/blocks/my-applications/application-row';
import { BulkBar } from '@/components/blocks/my-applications/bulk-bar';
import { SectionTitle, SubsectionTitle } from '@/components/blocks/portal-shell/titles';
import { Button } from '@/components/ui/button';
import { Checkbox, CheckboxField, CheckboxLabel } from '@/components/ui/checkbox';
import { Chip, ChipGroup } from '@/components/ui/chip';
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateMedia,
} from '@/components/ui/empty-state';
import { ResultList } from '@/components/ui/result-list';
import { Search } from '@/components/ui/search';
import { Body2 } from '@/components/ui/typography';

import type {
  ICitizenApplication,
  TActionResult,
  TApplicationStatus,
} from '@/components/blocks/my-applications/types';

type TApplicationFilter = 'all' | TApplicationStatus;

const NO_IDS: string[] = [];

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

interface IApplicationListProps {
  applications: ICitizenApplication[];
  defaultFilter?: TApplicationFilter;
  /** Opens in selection mode with these applications selected. */
  defaultSelectedIds?: string[];
  /** Adds "Download all" to the selection bar. */
  onDownload?: (ids: string[]) => TActionResult | Promise<TActionResult>;
  /** Adds "Track together" to the selection bar. */
  onTrack?: (ids: string[]) => TActionResult | Promise<TActionResult>;
}

/** The applications with filters, search, bulk selection and rows that open. */
function ApplicationList({
  applications,
  defaultFilter = 'all',
  defaultSelectedIds,
  onDownload,
  onTrack,
}: IApplicationListProps) {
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

  return (
    <section className='flex flex-col gap-4'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div className='flex flex-col gap-1'>
          <SectionTitle>Your applications</SectionTitle>
          {selecting && (
            <Body2 className='m-0 text-neutral-700'>
              Select multiple applications to download or track together
            </Body2>
          )}
        </div>
        {(onDownload || onTrack) && (
          <Button size='s' variant='outline' onClick={handleSelecting} className='mobile:min-h-11'>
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
  );
}

export type { TApplicationFilter };
export { ApplicationList };
