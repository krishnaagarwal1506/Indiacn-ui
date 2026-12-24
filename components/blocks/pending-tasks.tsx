'use client';

import { ArrowRight, Check, CircleAlert, ClipboardList, Clock } from 'lucide-react';
import { ReactNode, useCallback, useRef, useState } from 'react';

import {
  DashboardShell,
  type IDashboardShellProps,
  PageTitle,
  SectionTitle,
} from '@/components/blocks/portal-shell';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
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
  ResultListDetail,
  ResultListDetails,
  ResultListHeader,
  ResultListIcon,
  ResultListId,
  ResultListInfo,
  ResultListItem,
  ResultListMeta,
  ResultListTitle,
  ResultListToggle,
} from '@/components/ui/result-list';
import { Tag } from '@/components/ui/tag';
import { Body2 } from '@/components/ui/typography';

/** `pending` and `rejected` tasks wait for the citizen; the others do not. */
type TTaskStatus = 'pending' | 'under-review' | 'approved' | 'rejected';
type TTaskFilter = 'all' | TTaskStatus;
type TTaskUrgency = 'overdue' | 'soon' | 'later' | 'done';

interface IPendingTask {
  id: string;
  /** What to do, such as "Upload income proof". */
  title: string;
  /** The service and its reference, or the fee. */
  description: string;
  status: TTaskStatus;
  /** The time left in words, and how urgent it is. */
  due: { label: string; urgency: TTaskUrgency };
  /** Page where the task is done, or the receipt of a finished one. */
  action?: { label: string; href: string };
  icon?: ReactNode;
  /** Shown when the row is opened. Give the deadline as a full date. */
  details?: { label: string; value: ReactNode }[];
  /** Adds a "Contact support" link to the details. */
  supportHref?: string;
  /** Start with the details open. */
  defaultOpen?: boolean;
}

const FILTERS: { value: TTaskFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'under-review', label: 'Under review' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

const URGENCY = {
  overdue: { color: 'error', Icon: CircleAlert },
  soon: { color: 'warning', Icon: Clock },
  later: { color: 'info', Icon: Clock },
  done: { color: 'success', Icon: Check },
} as const;

/** Whether the citizen still has to do something. */
const needsAttention = ({ status }: IPendingTask) => status === 'pending' || status === 'rejected';

interface ITaskListProps {
  tasks: IPendingTask[];
  label: string;
}

/** Rows of tasks, each with its action and details. */
function TaskList({ tasks, label }: ITaskListProps) {
  return (
    <ResultList
      aria-label={label}
      className='overflow-hidden rounded-md border border-neutral-200 [&>li:last-child]:border-b-0'
    >
      {tasks.map(task => {
        const { id, title, description, due, action, icon, details, supportHref } = task;
        const { color, Icon } = URGENCY[due.urgency];
        const hasDetails = Boolean(details?.length || supportHref);

        return (
          <ResultListItem key={id} defaultOpen={task.defaultOpen}>
            <ResultListHeader>
              <ResultListIcon>{icon ?? <ClipboardList />}</ResultListIcon>
              <ResultListInfo>
                <ResultListTitle className='font-semibold'>{title}</ResultListTitle>
                <ResultListId>{description}</ResultListId>
              </ResultListInfo>
              <ResultListMeta>
                <Tag color={color}>
                  <Icon aria-hidden />
                  {due.label}
                </Tag>
              </ResultListMeta>
              <ResultListActions>
                {action &&
                  (task.status === 'approved' ? (
                    <Link
                      href={action.href}
                      size='s'
                      aria-label={`${action.label}: ${title}`}
                      className='mobile:min-h-11'
                    >
                      {action.label}
                    </Link>
                  ) : (
                    <Button
                      asChild
                      variant={due.urgency === 'later' ? 'outline' : 'filled'}
                      className='mobile:min-h-11'
                    >
                      <a href={action.href} aria-label={`${action.label}: ${title}`}>
                        {action.label}
                      </a>
                    </Button>
                  ))}
                {hasDetails && <ResultListToggle className='mobile:size-11' />}
              </ResultListActions>
            </ResultListHeader>
            {hasDetails && (
              <ResultListDetails>
                {details?.map(detail => (
                  <ResultListDetail key={detail.label} label={detail.label}>
                    {detail.value}
                  </ResultListDetail>
                ))}
                {supportHref && (
                  <ResultListDetail label='Have issues?'>
                    <Link
                      href={supportHref}
                      size='s'
                      suffixIcon={<ArrowRight aria-hidden />}
                      className='mobile:min-h-11'
                    >
                      Contact support
                    </Link>
                  </ResultListDetail>
                )}
              </ResultListDetails>
            )}
          </ResultListItem>
        );
      })}
    </ResultList>
  );
}

interface IPendingTasksProps extends Omit<IDashboardShellProps, 'children' | 'title'> {
  /** Tasks in the order to show them, most urgent first. */
  tasks: IPendingTask[];
  title?: string;
  /** What happens if the overdue tasks are not done. Shown in the overdue alert. */
  overdueMessage?: string;
  /** Heading above the approved tasks. */
  completedTitle?: string;
  defaultFilter?: TTaskFilter;
}

/** What a citizen still has to do, with due dates, an overdue alert and an all-clear message. */
function PendingTasks({
  tasks,
  title = 'Pending Tasks',
  overdueMessage,
  completedTitle = 'Completed',
  defaultFilter = 'all',
  ...shell
}: IPendingTasksProps) {
  const [filter, setFilter] = useState<TTaskFilter>(defaultFilter);
  const statusRef = useRef<HTMLDivElement>(null);
  const handleFilter = useCallback((value: string) => setFilter(value as TTaskFilter), []);
  const handleReset = () => {
    setFilter('all');
    // The button goes away with the empty message, so focus moves to the new count.
    statusRef.current?.focus();
  };

  const attention = tasks.filter(needsAttention).length;
  const overdue = tasks.filter(
    task => needsAttention(task) && task.due.urgency === 'overdue',
  ).length;
  const countOf = (value: TTaskFilter) =>
    value === 'all' ? tasks.length : tasks.filter(({ status }) => status === value).length;

  const shown = tasks.filter(({ status }) => filter === 'all' || status === filter);
  const open = shown.filter(({ status }) => status !== 'approved');
  const completed = shown.filter(({ status }) => status === 'approved');
  const allClear = tasks.every(({ status }) => status === 'approved');

  return (
    <DashboardShell {...shell}>
      <div className='flex flex-col gap-1'>
        <PageTitle>{title}</PageTitle>
        <Body2 className='m-0 text-neutral-700'>
          {attention === 0
            ? "You're all caught up"
            : attention === 1
              ? '1 task needs your attention'
              : `${attention} tasks need your attention`}
        </Body2>
      </div>
      {overdue > 0 && (
        <Alert status='error' type='system' dismissible className='mobile:pr-12 rounded-md px-5'>
          <div className='flex min-w-0 flex-1 flex-col gap-1'>
            <AlertTitle>
              {overdue === 1 ? '1 task is overdue' : `${overdue} tasks are overdue`}
            </AlertTitle>
            {overdueMessage && <AlertDescription>{overdueMessage}</AlertDescription>}
          </div>
        </Alert>
      )}
      {tasks.length > 0 && (
        <>
          <ChipGroup
            type='choice'
            value={filter}
            onValueChange={handleFilter}
            aria-label='Filter tasks by status'
            className='gap-3'
          >
            {FILTERS.map(({ value, label }) => (
              <Chip key={value} value={value} count={countOf(value)} className='mobile:min-h-11'>
                {label}
              </Chip>
            ))}
          </ChipGroup>
          <div
            ref={statusRef}
            role='status'
            tabIndex={-1}
            className='text-sm text-neutral-700 outline-none'
          >
            Showing {shown.length} of {tasks.length} tasks
          </div>
        </>
      )}
      {allClear && filter === 'all' && (
        <EmptyState className='py-10'>
          <EmptyStateMedia>
            <div
              aria-hidden
              className='bg-success-100 text-success-text flex size-16 items-center justify-center rounded-full'
            >
              <Check className='size-8' />
            </div>
          </EmptyStateMedia>
          <SectionTitle>No pending tasks</SectionTitle>
          <EmptyStateDescription className='text-neutral-700'>
            You have no pending tasks right now. All your applications are progressing smoothly.
          </EmptyStateDescription>
        </EmptyState>
      )}
      {open.length > 0 && (
        <section className='flex flex-col gap-4'>
          <SectionTitle>Your tasks</SectionTitle>
          <TaskList tasks={open} label='Your tasks' />
        </section>
      )}
      {completed.length > 0 && (
        <section className='flex flex-col gap-4'>
          <SectionTitle>{completedTitle}</SectionTitle>
          <TaskList tasks={completed} label={completedTitle} />
        </section>
      )}
      {shown.length === 0 && filter !== 'all' && (
        <EmptyState className='py-10'>
          <EmptyStateMedia />
          <SectionTitle>No tasks with this status</SectionTitle>
          <EmptyStateActions>
            <Button variant='outline' onClick={handleReset} className='mobile:min-h-11'>
              Show all tasks
            </Button>
          </EmptyStateActions>
        </EmptyState>
      )}
    </DashboardShell>
  );
}

export type { IPendingTask, IPendingTasksProps, TTaskFilter, TTaskStatus, TTaskUrgency };

export { PendingTasks };
