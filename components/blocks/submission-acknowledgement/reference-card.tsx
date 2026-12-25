'use client';

import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Body2, Label1 } from '@/components/ui/typography';

interface IReferenceCardProps {
  reference: string;
}

/** The application number, with a button to copy it. */
function ReferenceCard({ reference }: IReferenceCardProps) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copied = copyState === 'copied';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(reference);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
  };

  return (
    <div className='bg-primary-50 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-md p-4'>
      <div className='flex min-w-0 flex-col gap-1'>
        <Body2 className='text-neutral-700'>Application reference</Body2>
        <Label1 className='text-neutral text-lg leading-6 font-semibold break-all select-all'>
          {reference}
        </Label1>
      </div>
      <Button
        type='button'
        variant='outline'
        aria-label='Copy reference number'
        prefixIcon={copied ? <Check aria-hidden /> : <Copy aria-hidden />}
        className='mobile:min-h-11'
        onClick={handleCopy}
      >
        {copied ? 'Copied' : 'Copy'}
      </Button>
      <div role='status' className='w-full empty:sr-only'>
        {copyState !== 'idle' && (
          <Body2 className='text-neutral-700'>
            {copied
              ? 'Reference number copied.'
              : 'Could not copy. Select the number and copy it yourself.'}
          </Body2>
        )}
      </div>
    </div>
  );
}

export { ReferenceCard };
