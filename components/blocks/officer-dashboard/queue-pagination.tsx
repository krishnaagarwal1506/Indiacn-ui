'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef } from 'react';

import { Button } from '@/components/ui/button';
import { Pagination, PaginationContent, PaginationItem } from '@/components/ui/pagination';
import { Label1 } from '@/components/ui/typography';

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

export { QueuePagination };
