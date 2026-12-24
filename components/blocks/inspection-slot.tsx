'use client';

import { CalendarPlus, MapPin } from 'lucide-react';
import { ChangeEvent, ComponentProps, FormEvent, useId, useRef, useState } from 'react';

import {
  type ITrackerActionResult,
  type ITrackerSla,
  ReferenceNumber,
  TrackerActions,
  TrackerBackLink,
  TrackerCard,
  TrackerFacts,
  TrackerNotice,
  TrackerSummary,
  useTrackerAction,
} from '@/components/blocks/application-tracker';
import {
  FlowHeader,
  FlowShell,
  type IFlowShellProps,
  SectionTitle,
} from '@/components/blocks/portal-shell';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { InputMessage } from '@/components/ui/input';
import { Link } from '@/components/ui/link';
import { Select } from '@/components/ui/select';
import { StatusPipeline, StatusPipelineStep } from '@/components/ui/status-pipeline';
import {
  formatSlotTime,
  type ITimeSlotDay,
  type ITimeSlotValue,
  TimeSlotCompact,
} from '@/components/ui/time-slot';
import { Body2 } from '@/components/ui/typography';

/*
 * UX4G 3.4 Status Tracker / Inspection & Test Slot: notification, slot selection, confirmation,
 * confirmed, reschedule, and a slot the officer picked. UX4G embeds Google Maps on the
 * confirmation; here it is a link, so no address goes to a third party before the person asks.
 */

const MINUTES_IN_HOUR = 60;
const LOCALE = 'en-IN';

type TInspectionStep =
  | 'notification'
  | 'slot'
  | 'confirm'
  | 'confirmed'
  | 'reschedule'
  | 'reschedule-sent'
  | 'auto-scheduled';

/** Position in the three-step pipeline. Steps that are not listed do not show it. */
const PIPELINE_POSITION: Partial<Record<TInspectionStep, number>> = {
  notification: 0,
  slot: 1,
  confirm: 2,
  confirmed: 3,
};
const PIPELINE_LABELS = ['Schedule', 'Choose slot', 'Confirm'];

interface IInspection {
  /** What is checked, such as "Address verification". */
  type: string;
  /** Why it is needed, in one or two sentences. */
  reason: string;
  /** Last date to pick a slot. */
  scheduleBy: string;
  /** Address of the visit. */
  location: string;
  /** Map or directions page. */
  mapHref?: string;
}

interface IInspector {
  /** Designation, not a personal name. */
  role: string;
  office: string;
}

interface IInspectionBooking extends ITrackerActionResult {
  /** Inspection reference, shown once the slot is booked. */
  reference?: string;
}

interface IInspectionReschedule {
  reason: string;
  slot: ITimeSlotValue;
}

type TBookingResult = IInspectionBooking | void;
type TRescheduleResult = ITrackerActionResult | void;

const NO_STEPS: string[] = [];

interface IInspectionSlotProps
  extends Pick<IFlowShellProps, 'layout' | 'aside' | 'header' | 'footer' | 'className'> {
  serviceName: string;
  applicationId: string;
  inspection: IInspection;
  inspector: IInspector;
  /** Days on offer, for `TimeSlotCompact`. */
  days: ITimeSlotDay[];
  /** Books the slot. Return its `reference`, or `error` to show a message. */
  onConfirm: (slot: ITimeSlotValue) => TBookingResult | Promise<TBookingResult>;
  /** Sends a reschedule request. Without it a booked slot cannot be changed. */
  onReschedule?: (request: IInspectionReschedule) => TRescheduleResult | Promise<TRescheduleResult>;
  /** Choices for why the slot does not suit. */
  rescheduleReasons?: string[];
  /** What happens to the current slot meanwhile. Shown before and after the request is sent. */
  rescheduleNote?: string;
  /** Time left to pick a slot. */
  sla?: ITrackerSla;
  /** Length of a visit in minutes. Shows the end time too. */
  slotMinutes?: number;
  /** Slot the officer picked. Opens on the accept screen. */
  officerSlot?: ITimeSlotValue;
  /** What happens after booking, in order. */
  nextSteps?: string[];
  onAddToCalendar?: (slot: ITimeSlotValue) => void;
  contactHref?: string;
  contactLabel?: string;
  /** Loads more `days` when the month changes. */
  onMonthChange?: (month: Date) => void;
  /** Day to mark as today. Defaults to the current day. */
  today?: Date;
  /** Screen to open with. */
  initialStep?: TInspectionStep;
  /** Slot already chosen or booked. */
  initialSlot?: ITimeSlotValue;
  /** Reference of a slot that is already booked. */
  initialReference?: string;
  backHref?: string;
}

/** `Thu, 16 Apr 2026`. */
const formatSlotDate = (date: Date) =>
  [
    date.toLocaleDateString(LOCALE, { weekday: 'short' }),
    date.toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' }),
  ].join(', ');

/** `11:00 AM`, or `11:00 AM to 11:30 AM` when the length of the visit is known. */
function formatSlotRange(time: string, minutes?: number) {
  if (!minutes) return formatSlotTime(time);
  const [hour, minute] = time.split(':').map(Number);
  const end = hour * MINUTES_IN_HOUR + minute + minutes;
  const endTime = `${Math.floor(end / MINUTES_IN_HOUR) % 24}:${end % MINUTES_IN_HOUR}`;

  return `${formatSlotTime(time)} to ${formatSlotTime(endTime)}`;
}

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

/** Focuses the day the calendar is on. On small screens it may be hidden, and focus stays. */
const focusSlotField = (id: string) =>
  document
    .getElementById(id)
    ?.querySelector<HTMLElement>('button[data-date][tabindex="0"]')
    ?.focus();

/**
 * Books a field inspection or test: why it is needed, a slot, a check, and the booking. Also
 * asks for another time, and accepts a slot the officer picked.
 */
function InspectionSlot({
  serviceName,
  applicationId,
  inspection,
  inspector,
  days,
  onConfirm,
  onReschedule,
  rescheduleReasons = NO_STEPS,
  rescheduleNote,
  sla,
  slotMinutes,
  officerSlot,
  nextSteps = NO_STEPS,
  onAddToCalendar,
  contactHref,
  contactLabel = 'Contact inspection office',
  onMonthChange,
  today,
  initialStep = officerSlot ? 'auto-scheduled' : 'notification',
  initialSlot,
  initialReference,
  backHref,
  ...shellProps
}: IInspectionSlotProps) {
  const [step, setStep] = useState(initialStep);
  const [moved, setMoved] = useState(false);
  const [slot, setSlot] = useState<ITimeSlotValue | null>(initialSlot ?? null);
  const [newSlot, setNewSlot] = useState<ITimeSlotValue | null>(null);
  const [reason, setReason] = useState('');
  const [reference, setReference] = useState(initialReference);
  const [showErrors, setShowErrors] = useState(false);
  const { pending, error, setError, run } = useTrackerAction();
  const cancelStep = useRef<TInspectionStep>(officerSlot ? 'auto-scheduled' : 'confirmed');
  const slotFieldId = useId();
  const reasonId = useId();

  const goTo = (next: TInspectionStep) => {
    setError(null);
    setShowErrors(false);
    setMoved(true);
    setStep(next);
  };
  const book = (chosen: ITimeSlotValue) =>
    run(
      'book',
      () => onConfirm(chosen),
      result => {
        setSlot(chosen);
        setReference(result?.reference);
        goTo('confirmed');
      },
    );

  const handleStart = () => goTo('slot');
  const handleReview = () => {
    if (slot) return goTo('confirm');
    setShowErrors(true);
    focusSlotField(slotFieldId);
  };
  const handleConfirm = () => {
    if (slot) void book(slot);
  };
  const handleAccept = () => {
    if (officerSlot) void book(officerSlot);
  };
  const handleAddToCalendar = () => {
    if (slot) onAddToCalendar?.(slot);
  };
  const handleStartReschedule = () => {
    cancelStep.current = step;
    setReason('');
    setNewSlot(null);
    goTo('reschedule');
  };
  const handleCancelReschedule = () => goTo(cancelStep.current);
  const handleReason = (event: ChangeEvent<HTMLSelectElement>) => setReason(event.target.value);
  const handleReschedule = (event: FormEvent) => {
    event.preventDefault();
    if (!reason || !newSlot) {
      setShowErrors(true);
      if (!reason) document.getElementById(reasonId)?.focus();
      else focusSlotField(slotFieldId);
      return;
    }
    if (onReschedule) {
      void run(
        'reschedule',
        () => onReschedule({ reason, slot: newSlot }),
        () => goTo('reschedule-sent'),
      );
    }
  };

  const slotFacts = (value: ITimeSlotValue) => [
    { label: 'Date', value: formatSlotDate(value.date) },
    { label: 'Time', value: formatSlotRange(value.time, slotMinutes) },
  ];
  const isPending = pending !== null;
  const errorNotice = error && (
    <TrackerNotice live status='error' statusLabel={false} title={error} />
  );
  const mapLink = inspection.mapHref && (
    <Link external size='s' href={inspection.mapHref} prefixIcon={<MapPin aria-hidden />}>
      View on map
    </Link>
  );
  const position = PIPELINE_POSITION[step];
  const currentSlot = slot ?? officerSlot;

  const renderStep = () => {
    switch (step) {
      case 'notification':
        return (
          <>
            <FlowHeader
              focusOnMount={moved}
              title='Field inspection required'
              description={inspection.reason}
            />
            <TrackerSummary
              headingLevel={2}
              title={serviceName}
              referenceLabel='Application ID'
              reference={applicationId}
              status='Inspection due'
              statusTone='warning'
              sla={sla}
            />
            <TrackerCard>
              <TrackerFacts
                facts={[
                  { label: 'Schedule by', value: inspection.scheduleBy },
                  { label: 'Inspection type', value: inspection.type },
                  { label: 'Location', value: inspection.location },
                ]}
              />
            </TrackerCard>
            <TrackerActions>
              <Button type='button' onClick={handleStart}>
                Schedule inspection
              </Button>
            </TrackerActions>
          </>
        );

      case 'slot':
        return (
          <>
            <FlowHeader
              focusOnMount={moved}
              title='Choose a time slot'
              description='Pick a date, then a time. The number beside each time is the places left.'
            />
            <TrackerCard>
              <TrackerFacts
                facts={[
                  { label: 'Assigned inspector', value: inspector.role },
                  { label: 'Office', value: inspector.office },
                ]}
              />
            </TrackerCard>
            <SlotField
              id={slotFieldId}
              aria-label='Inspection slot'
              days={days}
              today={today}
              onMonthChange={onMonthChange}
              minutes={slotMinutes}
              value={slot}
              onValueChange={setSlot}
              invalid={showErrors && !slot}
            />
            <TrackerActions>
              <Button type='button' onClick={handleReview}>
                Continue
              </Button>
            </TrackerActions>
          </>
        );

      case 'confirm':
        return (
          <>
            <FlowHeader focusOnMount={moved} title='Confirm your inspection' />
            {slot && (
              <TrackerCard>
                <SectionTitle className='text-base'>Selected slot</SectionTitle>
                <TrackerFacts facts={slotFacts(slot)} />
              </TrackerCard>
            )}
            <TrackerCard>
              <SectionTitle className='text-base'>Inspection location</SectionTitle>
              <Body2 className='text-neutral m-0'>{inspection.location}</Body2>
              {mapLink}
            </TrackerCard>
            <TrackerNotice status='info' title='Your slot is booked only after you confirm it.' />
            {errorNotice}
            <TrackerActions>
              <Button type='button' loading={isPending} disabled={!slot} onClick={handleConfirm}>
                Confirm inspection
              </Button>
              <Button type='button' variant='text' disabled={isPending} onClick={handleStart}>
                Choose a different slot
              </Button>
            </TrackerActions>
          </>
        );

      case 'confirmed':
        return (
          <>
            <FlowHeader focusOnMount={moved} tone='success' title='Inspection scheduled' />
            {reference && (
              <ReferenceNumber
                label='Inspection reference'
                value={reference}
                className='justify-center'
              />
            )}
            <TrackerCard className='border-primary-300 bg-primary-50'>
              <SectionTitle className='text-base'>Inspection details</SectionTitle>
              <TrackerFacts
                facts={[
                  ...(slot ? slotFacts(slot) : []),
                  { label: 'Location', value: inspection.location },
                  { label: 'Inspector', value: inspector.role },
                ]}
              />
            </TrackerCard>
            {nextSteps.length > 0 && (
              <TrackerCard>
                <SectionTitle className='text-base'>What happens next</SectionTitle>
                <ol className='text-neutral m-0 flex list-decimal flex-col gap-2 ps-5 text-sm leading-5'>
                  {nextSteps.map(item => (
                    <li key={item}>{item}</li>
                  ))}
                </ol>
              </TrackerCard>
            )}
            <TrackerActions>
              {onAddToCalendar && slot && (
                <Button
                  type='button'
                  prefixIcon={<CalendarPlus aria-hidden />}
                  onClick={handleAddToCalendar}
                >
                  Add to calendar
                </Button>
              )}
              {inspection.mapHref && (
                <Button asChild variant='outline'>
                  <a href={inspection.mapHref} target='_blank' rel='noopener noreferrer'>
                    Get directions (opens in a new tab)
                  </a>
                </Button>
              )}
              {onReschedule && (
                <Button type='button' variant='outline' onClick={handleStartReschedule}>
                  Reschedule
                </Button>
              )}
              {contactHref && (
                <Button asChild variant='text'>
                  <a href={contactHref}>{contactLabel}</a>
                </Button>
              )}
            </TrackerActions>
          </>
        );

      case 'reschedule':
        return (
          <>
            <FlowHeader
              focusOnMount={moved}
              title='Reschedule inspection'
              description={rescheduleNote}
            />
            {currentSlot && (
              <TrackerCard>
                <SectionTitle className='text-base'>Current slot</SectionTitle>
                <TrackerFacts facts={slotFacts(currentSlot)} />
              </TrackerCard>
            )}
            <form noValidate onSubmit={handleReschedule} className='flex flex-col gap-6'>
              <FormField
                required
                label='Reason for rescheduling'
                status={showErrors && !reason ? 'error' : 'default'}
                helpText={showErrors && !reason && 'Choose a reason.'}
              >
                <Select
                  id={reasonId}
                  placeholder='Choose a reason'
                  value={reason}
                  onChange={handleReason}
                >
                  {rescheduleReasons.map(option => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
              </FormField>
              <div className='flex flex-col gap-3'>
                <SectionTitle>New preferred slot</SectionTitle>
                <SlotField
                  id={slotFieldId}
                  aria-label='New preferred slot'
                  days={days}
                  today={today}
                  onMonthChange={onMonthChange}
                  minutes={slotMinutes}
                  value={newSlot}
                  onValueChange={setNewSlot}
                  invalid={showErrors && !newSlot}
                />
              </div>
              {errorNotice}
              <TrackerActions>
                <Button type='submit' loading={isPending}>
                  Request reschedule
                </Button>
                <Button
                  type='button'
                  variant='outline'
                  disabled={isPending}
                  onClick={handleCancelReschedule}
                >
                  Keep current slot
                </Button>
              </TrackerActions>
            </form>
          </>
        );

      case 'reschedule-sent':
        return (
          <>
            <FlowHeader
              focusOnMount={moved}
              tone='pending'
              title='Reschedule request sent'
              description={rescheduleNote ?? 'We have sent your request to the inspection office.'}
            />
            {newSlot && (
              <TrackerCard>
                <SectionTitle className='text-base'>Requested slot</SectionTitle>
                <TrackerFacts facts={slotFacts(newSlot)} />
              </TrackerCard>
            )}
            {contactHref && (
              <TrackerActions>
                <Button asChild variant='outline'>
                  <a href={contactHref}>{contactLabel}</a>
                </Button>
              </TrackerActions>
            )}
          </>
        );

      case 'auto-scheduled':
        return (
          <>
            <FlowHeader
              focusOnMount={moved}
              title='Your inspector has picked a slot for you'
              description={
                onReschedule
                  ? 'Accept this slot, or request a different time if it does not suit you.'
                  : 'Accept this slot to confirm the visit.'
              }
            />
            <TrackerCard className='border-primary-300 bg-primary-50'>
              <SectionTitle className='text-base'>Slot picked by the officer</SectionTitle>
              <TrackerFacts
                facts={[
                  ...(officerSlot ? slotFacts(officerSlot) : []),
                  { label: 'Location', value: inspection.location },
                  { label: 'Inspector', value: inspector.role },
                  { label: 'Status', value: 'Waiting for you to accept' },
                ]}
              />
            </TrackerCard>
            {errorNotice}
            <TrackerActions>
              <Button
                type='button'
                loading={isPending}
                disabled={!officerSlot}
                onClick={handleAccept}
              >
                Accept slot
              </Button>
              {onReschedule && (
                <Button
                  type='button'
                  variant='text'
                  disabled={isPending}
                  onClick={handleStartReschedule}
                >
                  Request a different time
                </Button>
              )}
            </TrackerActions>
          </>
        );
    }
  };

  return (
    <FlowShell size={step === 'slot' || step === 'reschedule' ? 'l' : 'm'} {...shellProps}>
      {backHref && <TrackerBackLink href={backHref} />}
      {position !== undefined && (
        <StatusPipeline size='s' labelPosition='center' aria-label='Booking progress'>
          {PIPELINE_LABELS.map((label, index) => (
            <StatusPipelineStep
              key={label}
              label={label}
              status={index < position ? 'completed' : index === position ? 'active' : 'pending'}
            />
          ))}
        </StatusPipeline>
      )}
      {/* The key makes a new step mount, so its heading can take focus. */}
      <div key={step} className='flex flex-col gap-6'>
        {renderStep()}
      </div>
    </FlowShell>
  );
}

export type {
  IInspection,
  IInspectionBooking,
  IInspectionReschedule,
  IInspectionSlotProps,
  IInspector,
  TInspectionStep,
};
export { InspectionSlot };
