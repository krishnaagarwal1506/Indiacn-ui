import { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface ITrackerFact {
  label: string;
  value: ReactNode;
}

interface ITrackerFactsProps extends Omit<ComponentProps<'dl'>, 'children'> {
  /** Rows without a value are left out. */
  facts: ITrackerFact[];
}

/** Labels and values, one row each. */
function TrackerFacts({ className, facts, ...props }: ITrackerFactsProps) {
  return (
    <dl className={cn('m-0 flex flex-col gap-3', className)} {...props}>
      {facts
        .filter(({ value }) => value !== undefined && value !== null && value !== '')
        .map(({ label, value }) => (
          <div key={label} className='flex flex-wrap items-baseline justify-between gap-x-4'>
            <dt className='text-sm leading-5 text-neutral-700'>{label}</dt>
            <dd className='text-neutral m-0 min-w-0 text-sm leading-5 font-semibold break-words'>
              {value}
            </dd>
          </div>
        ))}
    </dl>
  );
}

export type { ITrackerFact };
export { TrackerFacts };
