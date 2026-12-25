'use client';

import { Check } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';

import { TaskList } from '@/components/blocks/pending-tasks/task-list';
import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { Button } from '@/components/ui/button';
import { Chip, ChipGroup } from '@/components/ui/chip';
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateMedia,
} from '@/components/ui/empty-state';

import type { IPendingTask, TTaskStatus } from '@/components/blocks/pending-tasks/types';

type TTaskFilter = 'all' | TTaskStatus;

const FILTERS: { value: TTaskFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'under-review', label: 'Under review' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

interface ITaskBoardProps {
  /** Tasks in the order to show them, most urgent first. */
  tasks: IPendingTask[];
  /** Heading above the approved tasks. */
  completedTitle?: string;
  defaultFilter?: TTaskFilter;
}

/** The tasks with a status filter, finished ones apart, and an all-clear message. */
function TaskBoard({
  tasks,
  completedTitle = 'Completed',
  defaultFilter = 'all',
}: ITaskBoardProps) {
  const [filter, setFilter] = useState<TTaskFilter>(defaultFilter);
  const statusRef = useRef<HTMLDivElement>(null);
  const handleFilter = useCallback((value: string) => setFilter(value as TTaskFilter), []);
  const handleReset = () => {
    setFilter('all');
    // The button goes away with the empty message, so focus moves to the new count.
    statusRef.current?.focus();
  };

  const countOf = (value: TTaskFilter) =>
    value === 'all' ? tasks.length : tasks.filter(({ status }) => status === value).length;

  const shown = tasks.filter(({ status }) => filter === 'all' || status === filter);
  const open = shown.filter(({ status }) => status !== 'approved');
  const completed = shown.filter(({ status }) => status === 'approved');
  const allClear = tasks.every(({ status }) => status === 'approved');

  return (
    <div className='flex flex-col gap-5'>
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
    </div>
  );
}

export type { TTaskFilter };
export { TaskBoard };
