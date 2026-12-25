import { ReactNode } from 'react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

interface IProfileCardProps {
  children: ReactNode;
  className?: string;
}

/** A white box of the profile. */
function ProfileCard({ children, className }: IProfileCardProps) {
  return (
    <section
      className={cn(
        'bg-neutral-0 mobile:p-4 flex flex-col gap-4 rounded-md border border-neutral-200 p-6',
        className,
      )}
    >
      {children}
    </section>
  );
}

/** Error of an action, announced when it appears. */
function ActionError({ message }: { message: string }) {
  return (
    <Alert status='error' type='system' live className='rounded-md px-4'>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}

/** Labels and values, two columns wide. */
function ProfileDetails({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className='mobile:grid-cols-1 m-0 grid grid-cols-2 gap-5'>
      {items.map(({ label, value }) => (
        <div key={label} className='flex min-w-0 flex-col gap-1'>
          <dt>
            <Label2 className='tracking-normal text-neutral-700'>{label}</Label2>
          </dt>
          <dd className='text-neutral m-0 text-base leading-6 break-words'>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export { ActionError, ProfileCard, ProfileDetails };
