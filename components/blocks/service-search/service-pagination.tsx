'use client';

import { MouseEvent } from 'react';

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { Body2 } from '@/components/ui/typography';

/** Up to this many pages, every page number is shown. */
const MAX_PAGE_LINKS = 7;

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

export { ServicePagination };
