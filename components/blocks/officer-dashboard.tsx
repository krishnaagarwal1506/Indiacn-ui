'use client';

import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  ChangeEvent,
  FormEvent,
  ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  DashboardShell,
  type IDashboardShellProps,
  PageTitle,
  SectionTitle,
  SubsectionTitle,
} from '@/components/blocks/portal-shell';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Chart } from '@/components/ui/chart';
import { Checkbox } from '@/components/ui/checkbox';
import { Dropdown, DropdownContent, DropdownItem, DropdownTrigger } from '@/components/ui/dropdown';
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateMedia,
} from '@/components/ui/empty-state';
import { FormField } from '@/components/ui/form-field';
import { Link } from '@/components/ui/link';
import {
  Modal,
  ModalBody,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from '@/components/ui/modal';
import { Pagination, PaginationContent, PaginationItem } from '@/components/ui/pagination';
import { Search } from '@/components/ui/search';
import { Select } from '@/components/ui/select';
import { SlaBadge, type TSlaStatus } from '@/components/ui/sla-progress';
import { type IStatCardProps, StatCard, StatCardGroup } from '@/components/ui/stat-card';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableRowHeader,
} from '@/components/ui/table';
import { Tag } from '@/components/ui/tag';
import { Body2, Label1 } from '@/components/ui/typography';

/*
 * Not a UX4G pattern: 3.4 only has the citizen's side. This is IndiaCN's own
 * page for the department officer who decides the applications, built from the
 * same parts and the same shell.
 */

type TQueueStatus = 'new' | 'in-review' | 'awaiting-documents' | 'approved' | 'rejected';
type TQueueSort = 'received' | 'sla';

interface IQueueApplication {
  /** Reference number. Must be unique. */
  id: string;
  applicant: string;
  service: string;
  /** Date as YYYY-MM-DD, so it can be sorted. */
  receivedOn: string;
  status: TQueueStatus;
  /** Working days left against the service limit; negative when it is over. Ignored once decided. */
  daysLeft: number;
  /** Page where the officer works on it. */
  href: string;
  /** Name of the officer it is with. */
  assignedTo?: string;
}

interface IOfficer {
  id: string;
  name: string;
}

/** `error` keeps the dialog open; `message` replaces the default confirmation. */
type TActionResult = void | { error: string } | { message: string };

interface IQueueRowAction {
  label: string;
  onSelect: (application: IQueueApplication) => TActionResult | Promise<TActionResult>;
}

interface IOfficerStat
  extends Pick<IStatCardProps, 'value' | 'label' | 'icon' | 'attention' | 'trend' | 'href'> {
  label: string;
}

interface IVolumePoint {
  /** Short name of the week or month. */
  label: string;
  received: number;
  decided: number;
}

const GENERIC_ERROR = 'Something went wrong. Please try again.';
const NO_ACTIONS: IQueueRowAction[] = [];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const STATUS = {
  new: { label: 'New', color: 'info' },
  'in-review': { label: 'In review', color: 'primary' },
  'awaiting-documents': { label: 'Awaiting documents', color: 'warning' },
  approved: { label: 'Approved', color: 'success' },
  rejected: { label: 'Rejected', color: 'error' },
} as const;

const STATUS_KEYS = Object.keys(STATUS) as TQueueStatus[];

/** Whether the application has a decision, so nobody has to work on it. */
const isDecided = ({ status }: IQueueApplication) => status === 'approved' || status === 'rejected';

/** 2026-04-10 as 10 Apr 2026. The same on server and client in every locale. */
function formatDate(isoDate: string) {
  const [year, month, day] = isoDate.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

/** `1 application`, `3 applications`. */
const countApplications = (count: number) =>
  `${count} ${count === 1 ? 'application' : 'applications'}`;

/** What the SLA badge says for an application. */
function getSla(
  application: IQueueApplication,
  dueSoonDays: number,
): { label: string; statusLabel: string; status: TSlaStatus } {
  const { daysLeft } = application;
  if (isDecided(application))
    return { label: 'Closed', statusLabel: 'Decided', status: 'disabled' };
  const days = `${Math.abs(daysLeft)} ${Math.abs(daysLeft) === 1 ? 'day' : 'days'}`;
  if (daysLeft < 0) {
    return { label: `${days} overdue`, statusLabel: 'SLA breached', status: 'error' };
  }
  const label = daysLeft === 0 ? 'Due today' : `${days} left`;
  return daysLeft <= dueSoonDays
    ? { label, statusLabel: 'Due soon', status: 'warning' }
    : { label, statusLabel: 'On track', status: 'success' };
}

interface ISortState {
  key: TQueueSort;
  ascending: boolean;
}

/** Orders by date or by time left. Decided applications have no time left, so they come last. */
function sortQueue(applications: IQueueApplication[], { key, ascending }: ISortState) {
  const direction = ascending ? 1 : -1;
  return [...applications].sort((a, b) => {
    if (key === 'received') return a.receivedOn.localeCompare(b.receivedOn) * direction;
    if (isDecided(a) !== isDecided(b)) return isDecided(a) ? 1 : -1;
    return (a.daysLeft - b.daysLeft) * direction;
  });
}

interface IOfficerChartsProps {
  volume: IVolumePoint[];
  statusCounts: { label: string; count: number }[];
}

/** Applications over time and by status. */
function OfficerCharts({ volume, statusCounts }: IOfficerChartsProps) {
  const volumeData = useMemo(
    () => ({
      labels: volume.map(({ label }) => label),
      datasets: [
        { label: 'Received', data: volume.map(({ received }) => received) },
        // Dashed, so the lines can be told apart without colour.
        { label: 'Decided', data: volume.map(({ decided }) => decided), borderDash: [8, 6] },
      ],
    }),
    [volume],
  );
  const statusData = useMemo(
    () => ({
      labels: statusCounts.map(({ label }) => label),
      datasets: [{ label: 'Applications', data: statusCounts.map(({ count }) => count) }],
    }),
    [statusCounts],
  );
  // One series, named by the title, so it needs no legend.
  const statusOptions = useMemo(
    () => ({ indexAxis: 'y' as const, plugins: { legend: { display: false } } }),
    [],
  );

  return (
    <section className='flex flex-col gap-4'>
      <SectionTitle>Workload</SectionTitle>
      <div className='grid gap-4 xl:grid-cols-2'>
        <Card className='min-w-0 p-5'>
          <Chart
            type='line'
            data={volumeData}
            title='Applications over time'
            summary='Applications received and decided in each period.'
            height={260}
          />
        </Card>
        <Card className='min-w-0 p-5'>
          <Chart
            type='bar'
            data={statusData}
            options={statusOptions}
            title='Applications by status'
            summary='Number of applications in each status.'
            height={260}
          />
        </Card>
      </div>
    </section>
  );
}

interface ISortableHeadProps {
  sortKey: TQueueSort;
  sort: ISortState;
  onSort: (key: TQueueSort) => void;
  children: ReactNode;
}

/** Column header with a button that sorts by it. */
function SortableHead({ sortKey, sort, onSort, children }: ISortableHeadProps) {
  const active = sort.key === sortKey;
  const Icon = active ? (sort.ascending ? ArrowUp : ArrowDown) : ArrowUpDown;
  const handleClick = () => onSort(sortKey);

  return (
    <TableHead aria-sort={active ? (sort.ascending ? 'ascending' : 'descending') : undefined}>
      <Button
        size='s'
        variant='text'
        color='neutral'
        suffixIcon={<Icon aria-hidden />}
        onClick={handleClick}
        className='mobile:min-h-11 -mx-3 font-semibold'
      >
        {children}
      </Button>
    </TableHead>
  );
}

interface IQueueRowProps {
  application: IQueueApplication;
  selected: boolean;
  dueSoonDays: number;
  /** Id of the menu button, so focus can return to it. */
  menuId: string;
  rowActions: IQueueRowAction[];
  onSelectedChange: (id: string, selected: boolean) => void;
  onAssign: (id: string, menuId: string) => void;
  onAction: (action: IQueueRowAction, application: IQueueApplication) => void;
}

/** One application in the queue. */
function QueueRow({
  application,
  selected,
  dueSoonDays,
  menuId,
  rowActions,
  onSelectedChange,
  onAssign,
  onAction,
}: IQueueRowProps) {
  const { id, applicant, service, receivedOn, status, href, assignedTo } = application;
  const decided = isDecided(application);
  const handleCheckedChange = (next: boolean | 'indeterminate') =>
    onSelectedChange(id, next === true);
  const handleAssign = () => onAssign(id, menuId);

  return (
    <TableRow selected={selected}>
      <TableCell className='w-12 pe-0'>
        <Checkbox
          checked={selected}
          disabled={decided}
          onCheckedChange={handleCheckedChange}
          aria-label={`Select ${id}`}
          className='mobile:after:absolute mobile:after:-inset-2.5'
        />
      </TableCell>
      <TableRowHeader>
        <Link href={href} size='s' className='mobile:min-h-11 whitespace-nowrap'>
          {id}
        </Link>
      </TableRowHeader>
      <TableCell>{applicant}</TableCell>
      <TableCell>{service}</TableCell>
      <TableCell className='whitespace-nowrap'>{formatDate(receivedOn)}</TableCell>
      <TableCell>
        <SlaBadge {...getSla(application, dueSoonDays)} />
      </TableCell>
      <TableCell>
        <Tag color={STATUS[status].color}>{STATUS[status].label}</Tag>
      </TableCell>
      <TableCell>{assignedTo ?? 'Not assigned'}</TableCell>
      <TableCell className='w-16'>
        {!decided && (
          // Not modal: the menu can open a dialog, which locks the page itself.
          <Dropdown trigger='overflow' size='s' modal={false}>
            <DropdownTrigger
              id={menuId}
              aria-label={`Actions for ${id}`}
              className='mobile:size-11'
            />
            <DropdownContent align='end'>
              <DropdownItem onSelect={handleAssign}>Assign to an officer</DropdownItem>
              {rowActions.map(action => {
                const handleSelect = () => onAction(action, application);
                return (
                  <DropdownItem key={action.label} onSelect={handleSelect}>
                    {action.label}
                  </DropdownItem>
                );
              })}
            </DropdownContent>
          </Dropdown>
        )}
      </TableCell>
    </TableRow>
  );
}

interface IQueuePaginationProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}

/** Previous and next page. They are buttons, because the page is state and not a URL. */
function QueuePagination({ page, pageCount, onPageChange }: IQueuePaginationProps) {
  const previousRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const handlePrevious = () => onPageChange(page - 1);
  const handleNext = () => onPageChange(page + 1);

  // A button that is disabled at the first or last page would keep focus and do nothing.
  useEffect(() => {
    const active = document.activeElement;
    const [previous, next] = [previousRef.current, nextRef.current];
    if (active === next && next?.disabled) previous?.focus();
    else if (active === previous && previous?.disabled) next?.focus();
  }, [page]);

  return (
    <Pagination aria-label='Queue pages' className='mx-0 w-auto'>
      <PaginationContent className='gap-3'>
        <PaginationItem>
          <Button
            ref={previousRef}
            size='s'
            variant='outline'
            color='neutral'
            disabled={page === 1}
            prefixIcon={<ChevronLeft aria-hidden />}
            onClick={handlePrevious}
            className='mobile:min-h-11'
          >
            Previous
          </Button>
        </PaginationItem>
        <PaginationItem>
          <Label1 className='text-neutral whitespace-nowrap'>
            Page {page} of {pageCount}
          </Label1>
        </PaginationItem>
        <PaginationItem>
          <Button
            ref={nextRef}
            size='s'
            variant='outline'
            color='neutral'
            disabled={page === pageCount}
            suffixIcon={<ChevronRight aria-hidden />}
            onClick={handleNext}
            className='mobile:min-h-11'
          >
            Next
          </Button>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

interface IAssignFormProps {
  ids: string[];
  officers: IOfficer[];
  onAssign: (ids: string[], officerId: string) => TActionResult | Promise<TActionResult>;
  onPendingChange: (pending: boolean) => void;
  onDone: (message: string) => void;
}

/** Chooses the officer. Lives inside the dialog, so it starts fresh each time. */
function AssignForm({ ids, officers, onAssign, onPendingChange, onDone }: IAssignFormProps) {
  const [officerId, setOfficerId] = useState('');
  const [missing, setMissing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const selectRef = useRef<HTMLSelectElement>(null);

  const handleOfficer = (event: ChangeEvent<HTMLSelectElement>) => {
    setOfficerId(event.target.value);
    setMissing(false);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (pending) return;
    const officer = officers.find(({ id }) => id === officerId);
    if (!officer) {
      setMissing(true);
      selectRef.current?.focus();
      return;
    }
    setPending(true);
    onPendingChange(true);
    setError(null);
    let result: TActionResult;
    try {
      result = await onAssign(ids, officer.id);
    } catch {
      result = { error: GENERIC_ERROR };
    }
    setPending(false);
    onPendingChange(false);
    if (result && 'error' in result) setError(result.error);
    else onDone(result?.message ?? `${countApplications(ids.length)} assigned to ${officer.name}.`);
  };

  return (
    <form noValidate onSubmit={handleSubmit} className='flex min-h-0 flex-col'>
      <ModalBody className='flex flex-col gap-4 py-5'>
        <FormField
          label='Officer'
          required
          status={missing ? 'error' : 'default'}
          helpText={missing ? 'Choose an officer' : undefined}
        >
          <Select
            ref={selectRef}
            value={officerId}
            onChange={handleOfficer}
            placeholder='Choose an officer'
          >
            {officers.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </Select>
        </FormField>
        {error && (
          <Alert status='error' type='system' live className='rounded-md px-4'>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </ModalBody>
      <ModalFooter>
        <ModalClose asChild>
          <Button
            type='button'
            variant='outline'
            color='neutral'
            disabled={pending}
            className='mobile:min-h-11'
          >
            Cancel
          </Button>
        </ModalClose>
        <Button type='submit' loading={pending} className='mobile:min-h-11'>
          Assign
        </Button>
      </ModalFooter>
    </form>
  );
}

interface IApplicationQueueProps {
  applications: IQueueApplication[];
  officers: IOfficer[];
  rowActions: IQueueRowAction[];
  dueSoonDays: number;
  pageSize: number;
  onAssign: (ids: string[], officerId: string) => TActionResult | Promise<TActionResult>;
}

/** The queue table with its search, filter, sorting, pages, selection and assign dialog. */
function ApplicationQueue({
  applications,
  officers,
  rowActions,
  dueSoonDays,
  pageSize,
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
      <EmptyState className='bg-neutral-0 rounded-md border border-neutral-200 px-4 py-10'>
        <EmptyStateMedia />
        <SubsectionTitle>No applications in your queue</SubsectionTitle>
        <EmptyStateDescription className='text-neutral-700'>
          New applications appear here when they are sent to your office.
        </EmptyStateDescription>
      </EmptyState>
    );
  }

  return (
    <>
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
    </>
  );
}

interface IOfficerDashboardProps extends Omit<IDashboardShellProps, 'children' | 'title'> {
  stats: IOfficerStat[];
  /** Applications received and decided in each period, oldest first. */
  volume: IVolumePoint[];
  /** How many applications are in each status. */
  statusCounts: { label: string; count: number }[];
  applications: IQueueApplication[];
  /** Officers an application can be given to. */
  officers: IOfficer[];
  /** Gives the applications to an officer. Pass the new `applications` when it is done. */
  onAssign: (ids: string[], officerId: string) => TActionResult | Promise<TActionResult>;
  title?: string;
  description?: string;
  /** More items for the menu of each row that has no decision yet. */
  rowActions?: IQueueRowAction[];
  /** An application with this many days left, or fewer, is marked "Due soon". */
  dueSoonDays?: number;
  pageSize?: number;
}

/** A department officer's page: key figures, workload charts and the application queue. */
function OfficerDashboard({
  stats,
  volume,
  statusCounts,
  applications,
  officers,
  onAssign,
  title = 'Applications',
  description,
  rowActions = NO_ACTIONS,
  dueSoonDays = 2,
  pageSize = 10,
  ...shell
}: IOfficerDashboardProps) {
  return (
    <DashboardShell {...shell}>
      <div className='flex flex-col gap-1'>
        <PageTitle>{title}</PageTitle>
        {description && <Body2 className='m-0 text-neutral-700'>{description}</Body2>}
      </div>
      <StatCardGroup aria-label='Key figures'>
        {stats.map(stat => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </StatCardGroup>
      <OfficerCharts volume={volume} statusCounts={statusCounts} />
      <section className='flex min-w-0 flex-col gap-4'>
        <SectionTitle>Application queue</SectionTitle>
        <ApplicationQueue
          applications={applications}
          officers={officers}
          rowActions={rowActions}
          dueSoonDays={dueSoonDays}
          pageSize={pageSize}
          onAssign={onAssign}
        />
      </section>
    </DashboardShell>
  );
}

export type {
  IOfficer,
  IOfficerDashboardProps,
  IOfficerStat,
  IQueueApplication,
  IQueueRowAction,
  IVolumePoint,
  TQueueStatus,
};

export { OfficerDashboard };
