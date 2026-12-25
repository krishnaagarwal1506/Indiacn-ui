'use client';

import { Copy } from 'lucide-react';
import { ComponentProps, useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Body2, Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

const COPIED_FOR_MS = 3000;

interface IReferenceNumberProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** What the number is, such as "Application ID". */
  label: string;
  value: string;
}

/** A reference number as selectable text, with a button that copies it. */
function ReferenceNumber({ className, label, value, ...props }: IReferenceNumberProps) {
  const [message, setMessage] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleCopy = async () => {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(value);
      setMessage('Copied');
      timer.current = setTimeout(() => setMessage(''), COPIED_FOR_MS);
    } catch {
      setMessage('Could not copy. Select the number to copy it.');
    }
  };

  return (
    <div className={cn('flex flex-wrap items-center gap-x-2', className)} {...props}>
      <Body2 className='m-0 min-w-0 tracking-normal break-words text-neutral-700'>
        {`${label} · ${value}`}
      </Body2>
      <Button
        type='button'
        iconButton
        size='s'
        variant='text'
        color='neutral'
        aria-label={`Copy ${label}`}
        className='mobile:size-11'
        onClick={handleCopy}
      >
        <Copy aria-hidden />
      </Button>
      <Label2 role='status' className='tracking-normal text-neutral-700'>
        {message}
      </Label2>
    </div>
  );
}

export { ReferenceNumber };
