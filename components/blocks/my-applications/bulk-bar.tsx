'use client';

import { useState } from 'react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Body2, Label1 } from '@/components/ui/typography';

import type { TActionResult } from '@/components/blocks/my-applications/types';

const GENERIC_ERROR = 'Something went wrong. Please try again.';

interface IBulkBarProps {
  selectedIds: string[];
  /** Selected applications that the filter or search hides. */
  hiddenCount: number;
  onClear: () => void;
  onDownload?: (ids: string[]) => TActionResult | Promise<TActionResult>;
  onTrack?: (ids: string[]) => TActionResult | Promise<TActionResult>;
}

/** The count of selected applications and what can be done with them. */
function BulkBar({ selectedIds, hiddenCount, onClear, onDownload, onTrack }: IBulkBarProps) {
  const [pending, setPending] = useState<'download' | 'track' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const none = selectedIds.length === 0;

  const run = async (
    name: 'download' | 'track',
    action: (ids: string[]) => TActionResult | Promise<TActionResult>,
  ) => {
    setPending(name);
    setError(null);
    try {
      const result = await action(selectedIds);
      if (result) setError(result.error);
    } catch {
      setError(GENERIC_ERROR);
    }
    setPending(null);
  };

  const handleDownload = () => onDownload && run('download', onDownload);
  const handleTrack = () => onTrack && run('track', onTrack);

  return (
    <div className='flex flex-col gap-3'>
      <div className='bg-primary-100 border-primary flex flex-wrap items-center gap-3 rounded-md border px-5 py-3'>
        <div role='status' className='me-auto'>
          <Label1 className='text-neutral text-base leading-5 font-semibold'>
            {selectedIds.length} selected
          </Label1>
          {hiddenCount > 0 && (
            <Body2 className='text-neutral m-0'>{hiddenCount} not shown by the filter</Body2>
          )}
        </div>
        <Button variant='text' onClick={onClear} className='mobile:min-h-11'>
          Clear selection
        </Button>
        {onDownload && (
          <Button
            variant='outline'
            onClick={handleDownload}
            loading={pending === 'download'}
            disabled={none || pending === 'track'}
            className='mobile:min-h-11 mobile:flex-1'
          >
            Download all
          </Button>
        )}
        {onTrack && (
          <Button
            onClick={handleTrack}
            loading={pending === 'track'}
            disabled={none || pending === 'download'}
            className='mobile:min-h-11 mobile:flex-1'
          >
            Track together
          </Button>
        )}
      </div>
      {error && (
        <Alert status='error' type='system' live className='rounded-md'>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}

export { BulkBar };
