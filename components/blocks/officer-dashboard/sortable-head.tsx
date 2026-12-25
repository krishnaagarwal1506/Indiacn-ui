'use client';

import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { TableHead } from '@/components/ui/table';

import type { ISortState, TQueueSort } from '@/components/blocks/officer-dashboard/types';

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

export { SortableHead };
