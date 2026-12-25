'use client';

import { ChangeEvent, useState } from 'react';

import { NoticeItem } from '@/components/blocks/notice-board/notice-item';
import { isClosed, KINDS } from '@/components/blocks/notice-board/utils';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { EmptyState, EmptyStateActions, EmptyStateDescription } from '@/components/ui/empty-state';
import { FormField } from '@/components/ui/form-field';
import { Label } from '@/components/ui/label';
import { Search } from '@/components/ui/search';
import { Select } from '@/components/ui/select';
import { Body2 } from '@/components/ui/typography';

import type { INotice, TNoticeKind } from '@/components/blocks/notice-board/types';

interface INoticeListProps {
  notices: INotice[];
  /** Today in India as `YYYY-MM-DD`, from your server. Decides which notices are closed. */
  today: string;
  /** Notices to show before "Show more". */
  pageSize?: number;
}

/** Notices, newest first, with a search, a type filter and the closed ones on request. */
function NoticeList({ notices, today, pageSize = 5 }: INoticeListProps) {
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<TNoticeKind | ''>('');
  const [withClosed, setWithClosed] = useState(false);
  const [limit, setLimit] = useState(pageSize);

  const needle = query.trim().toLowerCase();
  const matching = notices
    .filter(
      notice =>
        (!kind || notice.kind === kind) &&
        (withClosed || !isClosed(notice, today)) &&
        [notice.title, notice.reference, notice.department].some(text =>
          text.toLowerCase().includes(needle),
        ),
    )
    .sort((a, b) => b.published.localeCompare(a.published));
  const shown = matching.slice(0, limit);

  const handleQuery = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
    setLimit(pageSize);
  };
  const handleClear = () => setQuery('');
  const handleKind = (event: ChangeEvent<HTMLSelectElement>) => {
    setKind(event.target.value as TNoticeKind | '');
    setLimit(pageSize);
  };
  const handleClosed = (checked: boolean | 'indeterminate') => {
    setWithClosed(checked === true);
    setLimit(pageSize);
  };
  const handleMore = () => setLimit(count => count + pageSize);
  const handleReset = () => {
    setQuery('');
    setKind('');
    setWithClosed(true);
  };

  return (
    <div className='flex flex-col gap-5'>
      <div className='flex flex-wrap items-end gap-4'>
        <div className='mobile:flex-[1_1_100%] min-w-0 flex-1'>
          <FormField label='Search notices'>
            <Search
              placeholder='Title, number or department'
              value={query}
              onChange={handleQuery}
              onClear={handleClear}
            />
          </FormField>
        </div>
        <div className='mobile:flex-[1_1_100%] w-56'>
          <FormField label='Type'>
            <Select value={kind} onChange={handleKind}>
              <option value=''>All types</option>
              {KINDS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </FormField>
        </div>
      </div>
      <div className='flex min-h-11 items-center gap-2'>
        <Checkbox id='with-closed' checked={withClosed} onCheckedChange={handleClosed} />
        <Label htmlFor='with-closed'>Show closed notices too</Label>
      </div>
      <Body2 role='status' className='m-0 text-neutral-700'>
        {matching.length === 0
          ? 'No notices match'
          : `Showing ${shown.length} of ${matching.length} ${matching.length === 1 ? 'notice' : 'notices'}`}
      </Body2>
      {matching.length === 0 ? (
        <EmptyState>
          <EmptyStateDescription>Try another word, or look at every notice.</EmptyStateDescription>
          <EmptyStateActions>
            <Button variant='outline' onClick={handleReset}>
              Show all notices
            </Button>
          </EmptyStateActions>
        </EmptyState>
      ) : (
        <ul role='list' className='m-0 flex list-none flex-col gap-4 p-0'>
          {shown.map(notice => (
            <li key={notice.id}>
              <NoticeItem notice={notice} today={today} />
            </li>
          ))}
        </ul>
      )}
      {matching.length > shown.length && (
        <Button variant='outline' onClick={handleMore} className='self-center'>
          Show more
        </Button>
      )}
    </div>
  );
}

export { NoticeList };
