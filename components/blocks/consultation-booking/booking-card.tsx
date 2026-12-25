import { ReactNode } from 'react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card } from '@/components/ui/card';
import { Body1, Body2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/** The centred card of the steps that are read rather than browsed. */
function BookingCard({ className, children }: { children: ReactNode; className?: string }) {
  return (
    <Card className={cn('mobile:p-4 mx-auto w-full max-w-[40rem] gap-6 rounded-xl p-6', className)}>
      {children}
    </Card>
  );
}

/** Labels and values of an appointment. */
function BookingDetails({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className='m-0 flex flex-col'>
      {items.map(({ label, value }) => (
        <div
          key={label}
          className='mobile:flex-col mobile:gap-1 flex gap-4 border-b border-neutral-100 py-3 last:border-b-0'
        >
          <dt className='w-44 shrink-0'>
            <Body2 className='text-neutral-700'>{label}</Body2>
          </dt>
          <dd className='m-0 min-w-0 flex-1 wrap-break-word'>
            <Body1 className='text-neutral font-medium'>{value}</Body1>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** The reason an action failed, read out at once. */
function BookingError({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <Alert status='error' live className='w-full min-w-0 shadow-none'>
      <AlertTitle>We could not complete this</AlertTitle>
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  );
}

export { BookingCard, BookingDetails, BookingError };
