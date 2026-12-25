'use client';

import { FormEvent, useId, useRef, useState } from 'react';

import { BookingError } from '@/components/blocks/consultation-booking/booking-card';
import { formatSlot, OTHER_REASON } from '@/components/blocks/consultation-booking/utils';
import { FlowActions, FlowHeader } from '@/components/blocks/portal-shell/flow-shell';
import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FormField } from '@/components/ui/form-field';
import { InputMessage } from '@/components/ui/input';
import {
  RadioGroup,
  RadioGroupContent,
  RadioGroupField,
  RadioGroupItem,
  RadioGroupLabel,
} from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { type ITimeSlotValue, TimeSlotCompact } from '@/components/ui/time-slot';

import type { IBookingProvider } from '@/components/blocks/consultation-booking/types';

const MAX_NOTE = 250;

interface IRescheduleStepProps {
  provider: IBookingProvider;
  original: ITimeSlotValue;
  duration: number;
  reasons: string[];
  focusOnMount: boolean;
  locale: string;
  onCancel: () => void;
  /** Resolves to an error message, or nothing when the request was sent. */
  onSubmit: (request: {
    slot: ITimeSlotValue;
    reason: string;
    note?: string;
  }) => Promise<string | undefined>;
  today?: Date;
}

/** Reason and new time for a booked appointment. */
function RescheduleStep({
  provider,
  original,
  duration,
  reasons,
  focusOnMount,
  locale,
  onCancel,
  onSubmit,
  today,
}: IRescheduleStepProps) {
  const baseId = useId();
  const reasonsRef = useRef<HTMLDivElement>(null);
  const slotsRef = useRef<HTMLDivElement>(null);
  const [reason, setReason] = useState('');
  const [slot, setSlot] = useState<ITimeSlotValue | null>(null);
  const [checked, setChecked] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const reasonError = checked && !reason ? 'Choose a reason' : undefined;
  const isSameSlot =
    slot?.time === original.time && slot.date.getTime() === original.date.getTime();
  const slotError = !checked
    ? undefined
    : !slot
      ? 'Choose a new date and time'
      : isSameSlot
        ? 'Choose a time different from your current appointment'
        : undefined;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    setChecked(true);
    if (!reason) {
      reasonsRef.current?.querySelector<HTMLElement>('[role=radio]')?.focus();
      return;
    }
    if (!slot || isSameSlot) {
      slotsRef.current?.focus();
      return;
    }
    const note = String(new FormData(event.currentTarget).get('note') ?? '').trim();
    setPending(true);
    setError(undefined);
    const message = await onSubmit({ slot, reason, note: note || undefined });
    setPending(false);
    setError(message);
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className='mx-auto flex w-full max-w-[53.75rem] flex-col gap-6'
    >
      <FlowHeader
        focusOnMount={focusOnMount}
        title='Request reschedule'
        description={`Your appointment now: ${formatSlot(original, duration, locale)} with ${provider.name}`}
      />
      <Card className='mobile:p-4 gap-4 p-6'>
        <SectionTitle id={`${baseId}-reason`}>Reason for reschedule</SectionTitle>
        <RadioGroup
          ref={reasonsRef}
          required
          aria-labelledby={`${baseId}-reason`}
          aria-describedby={reasonError && `${baseId}-reason-error`}
          error={Boolean(reasonError)}
          value={reason}
          onValueChange={setReason}
          className='mobile:gap-0'
        >
          {reasons.map(option => (
            <RadioGroupField key={option} className='mobile:py-3'>
              <RadioGroupItem value={option} />
              <RadioGroupContent>
                <RadioGroupLabel>{option}</RadioGroupLabel>
              </RadioGroupContent>
            </RadioGroupField>
          ))}
        </RadioGroup>
        {reasonError && (
          <InputMessage id={`${baseId}-reason-error`} status='error'>
            {reasonError}
          </InputMessage>
        )}
        {reason === OTHER_REASON && (
          <FormField label='Tell us more' optional>
            <Textarea name='note' maxLength={MAX_NOTE} rows={3} />
          </FormField>
        )}
      </Card>
      <div
        ref={slotsRef}
        role='group'
        tabIndex={-1}
        aria-labelledby={`${baseId}-slot`}
        aria-describedby={slotError && `${baseId}-slot-error`}
        className='flex flex-col gap-4 outline-none'
      >
        <SectionTitle id={`${baseId}-slot`}>Select a new slot</SectionTitle>
        <TimeSlotCompact
          aria-label={`New appointment times with ${provider.name}`}
          days={provider.days}
          today={today}
          locale={locale}
          value={slot}
          onValueChange={setSlot}
          className='mobile:shadow-none'
        />
        {slotError && (
          <InputMessage id={`${baseId}-slot-error`} status='error'>
            {slotError}
          </InputMessage>
        )}
      </div>
      <BookingError>{error}</BookingError>
      <FlowActions>
        <Button type='submit' loading={pending} className='mobile:min-h-11'>
          Request reschedule
        </Button>
        <Button
          type='button'
          variant='outline'
          color='neutral'
          disabled={pending}
          className='mobile:min-h-11'
          onClick={onCancel}
        >
          Cancel
        </Button>
      </FlowActions>
    </form>
  );
}

export { RescheduleStep };
