'use client';

import { useMemo, useState } from 'react';

import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { formatCount, LOW_PROGRESS, percentOf } from '@/components/blocks/scheme-dashboard/utils';
import { Button } from '@/components/ui/button';
import { Progress, ProgressBar } from '@/components/ui/progress';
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

import type { IStateEnrolment } from '@/components/blocks/scheme-dashboard/types';
import type { TIndiaStateCode } from '@/lib/india-map-data';

interface IStateTableProps {
  states: IStateEnrolment[];
  /** Row to highlight, such as the state chosen on the map. */
  selected?: TIndiaStateCode | null;
  /** Rows to show before "Show all". */
  initialRows?: number;
}

/** The states, furthest behind their target first. */
function StateTable({ states, selected, initialRows = 6 }: IStateTableProps) {
  const [expanded, setExpanded] = useState(false);
  const sorted = useMemo(() => [...states].sort((a, b) => percentOf(a) - percentOf(b)), [states]);
  // The chosen state is always shown, even when it is not among the first rows.
  const rows = sorted.filter(
    ({ code }, index) => expanded || index < initialRows || code === selected,
  );
  const toggle = () => setExpanded(shown => !shown);

  return (
    <section className='flex min-w-0 flex-col gap-4'>
      <SectionTitle>States furthest behind</SectionTitle>
      <Table className='min-w-[42rem]'>
        <TableCaption className='sr-only'>Enrolment by state, lowest progress first</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>State</TableHead>
            <TableHead className='text-end'>Enrolled</TableHead>
            <TableHead className='text-end'>Target</TableHead>
            <TableHead className='w-1/3'>Progress</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(state => {
            const percent = percentOf(state);
            const low = percent < LOW_PROGRESS;
            return (
              <TableRow key={state.code} selected={state.code === selected}>
                <TableRowHeader>{state.name}</TableRowHeader>
                <TableCell className='text-end tabular-nums'>
                  {formatCount(state.enrolled)}
                </TableCell>
                <TableCell className='text-end tabular-nums'>{formatCount(state.target)}</TableCell>
                <td className='px-4 py-3 align-middle'>
                  <div className='flex items-center gap-3'>
                    <Progress
                      value={percent}
                      height='0.5rem'
                      aria-label={`${state.name}, share of target`}
                      className='min-w-24 flex-1'
                    >
                      <ProgressBar
                        theme={low ? 'danger' : 'primary'}
                        value={Math.min(percent, 100)}
                      />
                    </Progress>
                    <Tag color={low ? 'error' : 'neutral'} size='s' className='tabular-nums'>
                      {percent}%{low && ', behind'}
                    </Tag>
                  </div>
                </td>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      {states.length > initialRows && (
        <Button variant='outline' onClick={toggle} aria-expanded={expanded} className='self-start'>
          {expanded ? 'Show fewer' : `Show all ${states.length} states`}
        </Button>
      )}
    </section>
  );
}

export { StateTable };
