import { ComponentProps } from 'react';

import { formatSlotDate, formatSlotRange } from '@/components/blocks/inspection-slot/utils';
import { InputMessage } from '@/components/ui/input';
import { type ITimeSlotValue, TimeSlotCompact } from '@/components/ui/time-slot';
import { Body2 } from '@/components/ui/typography';

interface ISlotFieldProps
  extends Pick<
    ComponentProps<typeof TimeSlotCompact>,
    'days' | 'today' | 'onMonthChange' | 'aria-label'
  > {
  id: string;
  value: ITimeSlotValue | null;
  onValueChange: (value: ITimeSlotValue | null) => void;
  invalid: boolean;
  minutes?: number;
}

/** The slot picker, its error, and the chosen slot in words. */
function SlotField({ id, value, minutes, invalid, ...props }: ISlotFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div id={id} className='flex flex-col gap-2'>
      <TimeSlotCompact
        value={value}
        aria-describedby={invalid ? errorId : undefined}
        className='max-w-full shadow-none'
        {...props}
      />
      <div role='alert'>
        {invalid && (
          <InputMessage id={errorId} status='error'>
            Choose a date and a time.
          </InputMessage>
        )}
      </div>
      <Body2 role='status' className='text-neutral m-0 font-medium'>
        {value &&
          `Selected: ${formatSlotDate(value.date)}, ${formatSlotRange(value.time, minutes)}`}
      </Body2>
    </div>
  );
}

export { SlotField };
