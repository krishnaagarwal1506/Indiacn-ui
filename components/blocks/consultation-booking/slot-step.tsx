'use client';

import { useState } from 'react';

import { FlowHeader } from '@/components/blocks/portal-shell/flow-shell';
import { Button } from '@/components/ui/button';
import { type ITimeSlotValue, TimeSlotWeekly } from '@/components/ui/time-slot';
import { Label1 } from '@/components/ui/typography';

import type { IBookingProvider } from '@/components/blocks/consultation-booking/types';

/*
 * UX4G 3.4 Consultation Slot Booking: choose a person, choose a slot, review, confirmed, and
 * reschedule.
 *
 * Departures from 3.4: it tells people both that a slot is not reserved until confirmed and that
 * it is held for 5 minutes, so the hold only shows when `holdMinutes` says there is one; and a
 * sent reschedule request ends on a screen of its own, which 3.4 leaves out.
 */

const DAYS_PER_PAGE = 7;

const SLOT_LABELS = { cancel: 'Back', confirm: 'Continue' };

interface ISlotStepProps {
  provider: IBookingProvider;
  duration: number;
  focusOnMount: boolean;
  locale: string;
  value: ITimeSlotValue | null;
  onValueChange: (value: ITimeSlotValue | null) => void;
  onBack: () => void;
  onContinue: () => void;
  today?: Date;
}

/** Date and time of the appointment, a week at a time. */
function SlotStep({
  provider,
  duration,
  focusOnMount,
  locale,
  value,
  onValueChange,
  onBack,
  onContinue,
  today,
}: ISlotStepProps) {
  const { days, name } = provider;
  const [week, setWeek] = useState(() => {
    const index = days.findIndex(({ date }) => date.getTime() === value?.date.getTime());
    return Math.max(0, Math.floor(index / DAYS_PER_PAGE));
  });
  const lastWeek = Math.max(0, Math.ceil(days.length / DAYS_PER_PAGE) - 1);
  const shown = days.slice(week * DAYS_PER_PAGE, (week + 1) * DAYS_PER_PAGE);
  const dayText = (date?: Date) =>
    date && new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(date);
  const handlePrevious = () => setWeek(week - 1);
  const handleNext = () => setWeek(week + 1);

  return (
    <div className='flex flex-col gap-6'>
      <FlowHeader
        focusOnMount={focusOnMount}
        title={`Select appointment time with ${name}`}
        description={`Choose a date and a ${duration}-minute slot. Your booking is not reserved until you confirm it.`}
      />
      {lastWeek > 0 && (
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <Button
            variant='outline'
            color='neutral'
            className='mobile:min-h-11'
            disabled={week === 0}
            onClick={handlePrevious}
          >
            Previous week
          </Button>
          <div role='status' className='mobile:order-first mobile:w-full text-center'>
            <Label1 className='text-neutral'>
              {`${dayText(shown[0]?.date)} to ${dayText(shown.at(-1)?.date)}`}
            </Label1>
          </div>
          <Button
            variant='outline'
            color='neutral'
            className='mobile:min-h-11'
            disabled={week === lastWeek}
            onClick={handleNext}
          >
            Next week
          </Button>
        </div>
      )}
      <TimeSlotWeekly
        key={week}
        aria-label={`Appointment times with ${name}`}
        days={shown}
        today={today}
        locale={locale}
        value={value}
        onValueChange={onValueChange}
        labels={SLOT_LABELS}
        onCancel={onBack}
        onConfirm={onContinue}
      />
    </div>
  );
}

export { SlotStep };
