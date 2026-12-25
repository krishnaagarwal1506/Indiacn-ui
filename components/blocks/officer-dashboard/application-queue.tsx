'use client';

import { ChangeEvent, useId, useMemo, useRef, useState } from 'react';

import { AssignForm } from '@/components/blocks/officer-dashboard/assign-form';
import { QueuePagination } from '@/components/blocks/officer-dashboard/queue-pagination';
import { QueueRow } from '@/components/blocks/officer-dashboard/queue-row';
import { SortableHead } from '@/components/blocks/officer-dashboard/sortable-head';
import {
  countApplications,
  GENERIC_ERROR,
  isDecided,
  STATUS,
  STATUS_KEYS,
} from '@/components/blocks/officer-dashboard/utils';
import { SectionTitle, SubsectionTitle } from '@/components/blocks/portal-shell/titles';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateMedia,
} from '@/components/ui/empty-state';
import { FormField } from '@/components/ui/form-field';
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalHeader,
  ModalTitle,
} from '@/components/ui/modal';
import { Search } from '@/components/ui/search';
import { Select } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCaption,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Body2, Label1 } from '@/components/ui/typography';

import type {
  IOfficer,
  IQueueApplication,
  IQueueRowAction,
  ISortState,
  TActionResult,
  TQueueSort,
  TQueueStatus,
} from '@/components/blocks/officer-dashboard/types';

const NO_ACTIONS: IQueueRowAction[] = [];

/** Orders by date or by time left. Decided applications have no time left, so they come last. */
function sortQueue(applications: IQueueApplication[], { key, ascending }: ISortState) {
  const direction = ascending ? 1 : -1;
  return [...applications].sort((a, b) => {
    if (key === 'received') return a.receivedOn.localeCompare(b.receivedOn) * direction;
    if (isDecided(a) !== isDecided(b)) return isDecided(a) ? 1 : -1;
    return (a.daysLeft - b.daysLeft) * direction;
  });
}

interface IApplicationQueueProps {
  applications: IQueueApplication[];
  /** Officers an application can be given to. */
  officers: IOfficer[];
  /** Gives the applications to an officer. Pass the new `applications` when it is done. */
  onAssign: (ids: string[], officerId: string) => TActionResult | Promise<TActionResult>;
  /** More items for the menu of each row that has no decision yet. */
  rowActions?: IQueueRowAction[];
  /** An application with this many days left, or fewer, is marked "Due soon". */
  dueSoonDays?: number;
  pageSize?: number;
}

/** The queue table with its search, filter, sorting, pages, selection and assign dialog. */
function ApplicationQueue({
  applications,
  officers,
  rowActions = NO_ACTIONS,
  dueSoonDays = 2,
  pageSize = 10,
  onAssign,
}: IApplicationQueueProps) {
  const baseId = useId();
  const assignButtonId = `${baseId}-assign`;
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<TQueueStatus | ''>('');
  const [sort, setSort] = useState<ISortState>({ key: 'sla', ascending: true });
  const [requestedPage, setRequestedPage] = useState(1);
  const [selection, setSelection] = useState<string[]>([]);
  const [assigning, setAssigning] = useState<string[]>([]);
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignPending, setAssignPending] = useState(false);
  const [notice, setNotice] = useState<{ text: string; failed: boolean } | null>(null);
  const returnFocusId = useRef(assignButtonId);
  const countRef = useRef<HTMLDivElement>(null);

  const matching = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const found = applications.filter(
      application =>
        (status === '' || application.status === status) &&
        [application.id, application.applicant, application.service].some(text =>
          text.toLowerCase().includes(needle),
        ),
    );
    return sortQueue(found, sort);
  }, [applications, query, status, sort]);

  // The list can get shorter under the page, for example after a refresh.
  const pageCount = Math.max(1, Math.ceil(matching.length / pageSize));
  const page = Math.min(requestedPage, pageCount);
  const start = (page - 1) * pageSize;
  const rows = matching.slice(start, start + pageSize);

  // Leaves out applications that were decided or removed since they were selected.
  const selectedIds = applications
    .filter(application => selection.includes(application.id) && !isDecided(application))
    .map(({ id }) => id);
  const selectable = rows.filter(row => !isDecided(row)).map(({ id }) => id);
  const selectedOnPage = selectable.filter(id => selectedIds.includes(id)).length;
  const elsewhere = selectedIds.length - selectedOnPage;

  const handleQuery = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
    setRequestedPage(1);
  };
  const handleQueryClear = () => {
    setQuery('');
    setRequestedPage(1);
  };
  const handleStatus = (event: ChangeEvent<HTMLSelectElement>) => {
    setStatus(event.target.value as TQueueStatus | '');
    setRequestedPage(1);
  };
  const handleSort = (key: TQueueSort) => {
    setSort({ key, ascending: sort.key === key ? !sort.ascending : true });
    setRequestedPage(1);
  };
  const handleReset = () => {
    setStatus('');
    handleQueryClear();
    // The button goes away with the empty message, so focus moves to the new count.
    countRef.current?.focus();
  };

  const handleSelected = (id: string, selected: boolean) =>
    setSelection(selected ? [...selectedIds, id] : selectedIds.filter(other => other !== id));
  const handleSelectPage = (next: boolean | 'indeterminate') => {
    const others = selectedIds.filter(id => !selectable.includes(id));
    setSelection(next === true ? [...others, ...selectable] : others);
  };
  const handleClear = () => {
    setSelection([]);
    countRef.current?.focus();
  };

  const openAssign = (ids: string[], focusId: string) => {
    returnFocusId.current = focusId;
    setNotice(null);
    setAssigning(ids);
    setAssignOpen(true);
  };
  const handleAssignSelected = () => openAssign(selectedIds, assignButtonId);
  const handleAssignRow = (id: string, menuId: string) => openAssign([id], menuId);
  const handleAssignOpen = (open: boolean) => {
    if (!assignPending) setAssignOpen(open);
  };
  const handleAssigned = (text: string) => {
    setAssignOpen(false);
    setSelection(selectedIds.filter(id => !assigning.includes(id)));
    setNotice({ text, failed: false });
  };
  const handleAssignCloseFocus = (event: Event) => {
    event.preventDefault();
    (document.getElementById(returnFocusId.current) ?? countRef.current)?.focus();
  };

  const handleAction = async (action: IQueueRowAction, application: IQueueApplication) => {
    setNotice(null);
    try {
      const result = await action.onSelect(application);
      if (!result) return;
      setNotice(
        'error' in result
          ? { text: result.error, failed: true }
          : { text: result.message, failed: false },
      );
    } catch {
      setNotice({ text: GENERIC_ERROR, failed: true });
    }
  };

  const handleNoticeClose = () => setNotice(null);

  if (applications.length === 0) {
    return (
      <section className='flex min-w-0 flex-col gap-4'>
        <SectionTitle>Application queue</SectionTitle>
        <EmptyState className='bg-neutral-0 rounded-md border border-neutral-200 px-4 py-10'>
          <EmptyStateMedia />
          <SubsectionTitle>No applications in your queue</SubsectionTitle>
          <EmptyStateDescription className='text-neutral-700'>
            New applications appear here when they are sent to your office.
          </EmptyStateDescription>
        </EmptyState>
      </section>
    );
  }

  return (
    <section className='flex min-w-0 flex-col gap-4'>
      <SectionTitle>Application queue</SectionTitle>
      <div className='flex flex-wrap items-end gap-4'>
        <div className='min-w-0 flex-[1_1_16rem]'>
          <Search
            label='Search the queue'
            placeholder='Reference, applicant or service'
            value={query}
            onChange={handleQuery}
            onClear={handleQueryClear}
            containerClassName='mobile:h-12'
          />
        </div>
        <div className='mobile:flex-[1_1_100%] w-56'>
          <FormField label='Status'>
            <Select value={status} onChange={handleStatus}>
              <option value=''>All statuses</option>
              {STATUS_KEYS.map(key => (
                <option key={key} value={key}>
                  {STATUS[key].label}
                </option>
              ))}
            </Select>
          </FormField>
        </div>
      </div>
      {/* Always in the page, so a new notice is announced. The margin hides its gap while empty. */}
      <div aria-live='polite' className='empty:-mt-4'>
        {notice && (
          <Alert
            type='system'
            status={notice.failed ? 'error' : 'success'}
            dismissible
            open
            onOpenChange={handleNoticeClose}
            className='mobile:pr-12 rounded-md px-5'
          >
            <AlertDescription className='flex-1'>{notice.text}</AlertDescription>
          </Alert>
        )}
      </div>
      {selectedIds.length > 0 && (
        <div className='bg-primary-100 border-primary flex flex-wrap items-center gap-3 rounded-md border px-5 py-3'>
          <div className='me-auto'>
            <Label1 className='text-neutral text-base leading-5 font-semibold'>
              {selectedIds.length} selected
            </Label1>
            {elsewhere > 0 && (
              <Body2 className='text-neutral m-0'>{elsewhere} not on this page</Body2>
            )}
          </div>
          <Button variant='text' onClick={handleClear} className='mobile:min-h-11'>
            Clear selection
          </Button>
          <Button id={assignButtonId} onClick={handleAssignSelected} className='mobile:min-h-11'>
            Assign
          </Button>
        </div>
      )}
      <div
        ref={countRef}
        role='status'
        tabIndex={-1}
        className='text-sm text-neutral-700 outline-none'
      >
        {matching.length === 0
          ? 'No applications match'
          : `Showing ${start + 1} to ${start + rows.length} of ${countApplications(matching.length)}`}
        {selectedIds.length > 0 && `, ${selectedIds.length} selected`}
      </div>
      {rows.length > 0 ? (
        <Table className='min-w-[70rem]'>
          <TableCaption className='sr-only'>Application queue</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead className='w-12 pe-0'>
                <Checkbox
                  aria-label='Select all on this page'
                  disabled={selectable.length === 0}
                  checked={
                    selectable.length > 0 && selectedOnPage === selectable.length
                      ? true
                      : selectedOnPage > 0 && 'indeterminate'
                  }
                  onCheckedChange={handleSelectPage}
                  className='mobile:after:absolute mobile:after:-inset-2.5'
                />
              </TableHead>
              <TableHead>Reference</TableHead>
              <TableHead>Applicant</TableHead>
              <TableHead>Service</TableHead>
              <SortableHead sortKey='received' sort={sort} onSort={handleSort}>
                Received
              </SortableHead>
              <SortableHead sortKey='sla' sort={sort} onSort={handleSort}>
                Time left
              </SortableHead>
              <TableHead>Status</TableHead>
              <TableHead>Assigned to</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(application => (
              <QueueRow
                key={application.id}
                application={application}
                selected={selectedIds.includes(application.id)}
                dueSoonDays={dueSoonDays}
                menuId={`${baseId}-menu-${application.id}`}
                rowActions={rowActions}
                onSelectedChange={handleSelected}
                onAssign={handleAssignRow}
                onAction={handleAction}
              />
            ))}
          </TableBody>
        </Table>
      ) : (
        <EmptyState className='py-10'>
          <EmptyStateMedia />
          <SubsectionTitle>No applications match</SubsectionTitle>
          <EmptyStateDescription className='text-neutral-700'>
            Try another word or status, or show the full queue.
          </EmptyStateDescription>
          <EmptyStateActions>
            <Button variant='outline' onClick={handleReset} className='mobile:min-h-11'>
              Show the full queue
            </Button>
          </EmptyStateActions>
        </EmptyState>
      )}
      {pageCount > 1 && (
        <QueuePagination page={page} pageCount={pageCount} onPageChange={setRequestedPage} />
      )}
      <Modal open={assignOpen} onOpenChange={handleAssignOpen}>
        <ModalContent onCloseAutoFocus={handleAssignCloseFocus}>
          <ModalHeader>
            <ModalTitle>Assign {countApplications(assigning.length)}</ModalTitle>
            <ModalDescription>The officer you choose will decide on them.</ModalDescription>
          </ModalHeader>
          <AssignForm
            ids={assigning}
            officers={officers}
            onAssign={onAssign}
            onPendingChange={setAssignPending}
            onDone={handleAssigned}
          />
        </ModalContent>
      </Modal>
    </section>
  );
}

export { ApplicationQueue };
