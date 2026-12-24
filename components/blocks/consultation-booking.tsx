'use client';

import { CalendarPlus, MapPin } from 'lucide-react';
import { FormEvent, ReactNode, useId, useRef, useState } from 'react';

import {
  FlowActions,
  FlowHeader,
  PortalShell,
  SectionTitle,
  SubsectionTitle,
} from '@/components/blocks/portal-shell';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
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
import { Tag } from '@/components/ui/tag';
import { Textarea } from '@/components/ui/textarea';
import {
  formatSlotTime,
  TimeSlotCompact,
  TimeSlotWeekly,
  type ITimeSlotDay,
  type ITimeSlotValue,
} from '@/components/ui/time-slot';
import { Body1, Body2, Label1 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 Consultation Slot Booking: choose a person, choose a slot, review, confirmed, and
 * reschedule.
 *
 * Departures from 3.4: it tells people both that a slot is not reserved until confirmed and that
 * it is held for 5 minutes, so the hold only shows when `holdMinutes` says there is one; and a
 * sent reschedule request ends on a screen of its own, which 3.4 leaves out.
 */

const DAYS_PER_PAGE = 7;
const DEFAULT_DURATION = 30;
const DEFAULT_LOCALE = 'en-IN';
const OTHER_REASON = 'Other reason';
const DEFAULT_REASONS = ['Schedule conflict', 'Personal emergency', OTHER_REASON];
const MAX_NOTE = 250;
const SLOT_LABELS = { cancel: 'Back', confirm: 'Continue' };
const FAILED = 'Something went wrong. Please try again.';

type TBookingStep = 'providers' | 'slot' | 'summary' | 'confirmed' | 'reschedule' | 'requested';

interface IBookingProvider {
  id: string;
  name: string;
  /** Field of work, such as "Family Law". */
  speciality: string;
  /** Where the appointment is. */
  office: string;
  /** Days on offer, in order. More than seven are shown a week at a time. */
  days: ITimeSlotDay[];
  /** Such as "12 yrs experience". */
  experience?: string;
  languages?: string[];
  /** Map or directions to the office. */
  directionsHref?: string;
}

interface IBookingRequest {
  provider: IBookingProvider;
  slot: ITimeSlotValue;
}

interface IBookingResult {
  /** Reference of the booking. */
  reference?: string;
  /** Calendar file or link for the appointment. */
  calendarHref?: string;
  /** Why it failed. Shown to the person, who stays on the step. */
  error?: string;
}

interface IRescheduleRequest extends IBookingRequest {
  /** The appointment to change. */
  original: ITimeSlotValue;
  reason: string;
  reference?: string;
  /** Details typed for "Other reason". */
  note?: string;
}

/** Free places over the days on offer. */
const countSlots = (days: ITimeSlotDay[]) =>
  days.reduce(
    (total, { closed, slots = [] }) =>
      closed ? total : total + slots.filter(({ available }) => available > 0).length,
    0,
  );

/** First letters of the last two words of a name. */
const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .slice(-2)
    .map(word => word[0])
    .join('');

/** `11:00` and 30 minutes as `11:30`. */
function addMinutes(time: string, minutes: number) {
  const [hours, mins] = time.split(':').map(Number);
  const total = hours * 60 + mins + minutes;
  return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

/** `Thu, 16 Apr 2026, 11:00 AM to 11:30 AM`. */
function formatSlot({ date, time }: ITimeSlotValue, duration: number, locale: string) {
  const day = new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
  return `${day}, ${formatSlotTime(time)} to ${formatSlotTime(addMinutes(time, duration))}`;
}

/** Runs an action of the app, turning anything it throws into a message for the person. */
async function attempt<TResult extends { error?: string }>(
  action: () => Promise<TResult | void> | TResult | void,
): Promise<TResult | { error?: string }> {
  try {
    return (await action()) ?? {};
  } catch {
    return { error: FAILED };
  }
}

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

interface IProviderCardProps {
  provider: IBookingProvider;
  onSelect: (provider: IBookingProvider) => void;
}

/** One person to book, with the number of free slots. */
function ProviderCard({ provider, onSelect }: IProviderCardProps) {
  const { name, speciality, experience, languages, days } = provider;
  const free = countSlots(days);
  return (
    <Card className='mobile:flex-wrap flex-row items-center gap-4 p-4'>
      <div aria-hidden className='mobile:hidden'>
        <Avatar size='l'>
          <AvatarFallback>{initialsOf(name)}</AvatarFallback>
        </Avatar>
      </div>
      <div className='flex min-w-0 flex-1 basis-60 flex-col gap-1'>
        <div className='flex flex-wrap items-center gap-x-3 gap-y-1'>
          <SubsectionTitle>{name}</SubsectionTitle>
          <Tag size='s' color={free > 0 ? 'success' : 'neutral'}>
            {free === 0 ? 'No slots' : `${free} ${free === 1 ? 'slot' : 'slots'}`}
          </Tag>
        </div>
        <Body2 className='text-neutral-700'>
          {[speciality, experience].filter(Boolean).join(' · ')}
        </Body2>
        {languages && languages.length > 0 && (
          <Body2 className='text-neutral-700'>{`Languages: ${languages.join(', ')}`}</Body2>
        )}
      </div>
      <Button
        disabled={free === 0}
        aria-label={`Select ${name}`}
        className='mobile:w-full mobile:min-h-11'
        onClick={onSelect.bind(null, provider)}
      >
        Select
      </Button>
    </Card>
  );
}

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

interface IConsultationBookingProps {
  /** People who can be booked. */
  providers: IBookingProvider[];
  /** Office or authority, such as "District Legal Services Authority, Pune". */
  authority: string;
  /** Books the slot. Return the reference, or an `error` such as "This slot was just taken". */
  onConfirm: (booking: IBookingRequest) => Promise<IBookingResult> | IBookingResult;
  /** Sends a reschedule request. Leave out to hide Reschedule. */
  onReschedule?: (
    request: IRescheduleRequest,
  ) => Promise<{ error?: string } | void> | { error?: string } | void;
  /** What the providers are, with its article, such as "an advocate". */
  providerNoun?: string;
  /** Label of the provider in the summary, such as "Advocate". */
  providerLabel?: string;
  /** Such as "In-person". */
  consultationType?: string;
  /** Length of a slot in minutes. */
  duration?: number;
  /** Minutes your server holds a chosen slot. Leave out if it does not hold it. */
  holdMinutes?: number;
  /** Shown on the confirmation, such as "Aadhaar, case papers, ID proof". */
  documents?: string;
  /** Where the details were sent. */
  sentNote?: string;
  rescheduleReasons?: string[];
  /** Step to open on, for example to reschedule a booking from a dashboard. */
  initialStep?: TBookingStep;
  /** Provider for an `initialStep` after the first. */
  initialProviderId?: string;
  /** Slot for an `initialStep` of `summary` or later. */
  initialSlot?: ITimeSlotValue;
  /** Booking for an `initialStep` of `confirmed` or later. */
  initialBooking?: Omit<IBookingResult, 'error'>;
  /** Shown above the first two steps. */
  breadcrumb?: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  /** BCP 47 locale for dates. */
  locale?: string;
  /** The day to mark as today. Defaults to the current day. */
  today?: Date;
}

const NO_BOOKING: Omit<IBookingResult, 'error'> = {};

/** Books an appointment with a person: provider, slot, summary, confirmation and reschedule. */
function ConsultationBooking({
  providers,
  authority,
  onConfirm,
  onReschedule,
  providerNoun = 'an adviser',
  providerLabel = 'Adviser',
  consultationType = 'In-person',
  duration = DEFAULT_DURATION,
  holdMinutes,
  documents,
  sentNote = 'We have sent your appointment details to your email and SMS.',
  rescheduleReasons = DEFAULT_REASONS,
  initialStep = 'providers',
  initialProviderId,
  initialSlot,
  initialBooking = NO_BOOKING,
  breadcrumb,
  header,
  footer,
  locale = DEFAULT_LOCALE,
  today,
}: IConsultationBookingProps) {
  const [requestedStep, setRequestedStep] = useState(initialStep);
  // The first screen leaves focus alone; every step after it takes focus to its heading.
  const [moved, setMoved] = useState(false);
  const [providerId, setProviderId] = useState(initialProviderId);
  const [slot, setSlot] = useState<ITimeSlotValue | null>(initialSlot ?? null);
  const [newSlot, setNewSlot] = useState<ITimeSlotValue | null>(null);
  const [booking, setBooking] = useState(initialBooking);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const provider = providers.find(({ id }) => id === providerId);
  // A later step needs what the earlier ones chose.
  const step = !provider
    ? 'providers'
    : !slot && requestedStep !== 'providers'
      ? 'slot'
      : requestedStep;

  const goTo = (next: TBookingStep) => {
    setError(undefined);
    setMoved(true);
    setRequestedStep(next);
  };
  const handleProvider = ({ id }: IBookingProvider) => {
    if (id !== providerId) setSlot(null);
    setProviderId(id);
    goTo('slot');
  };
  const handleConfirm = async () => {
    if (!provider || !slot || pending) return;
    setPending(true);
    setError(undefined);
    const result: IBookingResult = await attempt(() => onConfirm({ provider, slot }));
    setPending(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setBooking(result);
    goTo('confirmed');
  };
  const handleReschedule = async (request: {
    slot: ITimeSlotValue;
    reason: string;
    note?: string;
  }) => {
    if (!provider || !slot || !onReschedule) return undefined;
    const { error: message } = await attempt(() =>
      onReschedule({ ...request, provider, original: slot, reference: booking.reference }),
    );
    if (message) return message;
    setNewSlot(request.slot);
    goTo('requested');
    return undefined;
  };

  const renderStep = () => {
    if (!provider || step === 'providers') {
      return (
        <div className='flex flex-col gap-6'>
          <FlowHeader
            focusOnMount={moved}
            title={`Select ${providerNoun}`}
            description={`${authority} · ${providers.length} available`}
          />
          <SectionTitle className='sr-only'>Available now</SectionTitle>
          <ul className='m-0 flex list-none flex-col gap-4 p-0'>
            {providers.map(item => (
              <li key={item.id}>
                <ProviderCard provider={item} onSelect={handleProvider} />
              </li>
            ))}
          </ul>
        </div>
      );
    }

    if (step === 'slot' || !slot) {
      return (
        <SlotStep
          provider={provider}
          duration={duration}
          focusOnMount={moved}
          locale={locale}
          value={slot}
          onValueChange={setSlot}
          onBack={goTo.bind(null, 'providers')}
          onContinue={goTo.bind(null, 'summary')}
          today={today}
        />
      );
    }

    const when = formatSlot(slot, duration, locale);
    const office = `${provider.office}, ${authority}`;

    if (step === 'summary') {
      return (
        <BookingCard>
          <FlowHeader
            focusOnMount={moved}
            title='Confirm appointment'
            description='Review your details before confirming.'
          />
          <BookingDetails
            items={[
              { label: 'Date and time', value: when },
              { label: providerLabel, value: `${provider.name} · ${provider.speciality}` },
              { label: 'Office', value: office },
              { label: 'Consultation type', value: `${consultationType} · ${duration} minutes` },
            ]}
          />
          <Alert status='warning' className='w-full min-w-0 shadow-none'>
            <AlertTitle>
              {holdMinutes
                ? `Your slot is held for ${holdMinutes} minutes`
                : 'Your slot is not reserved yet'}
            </AlertTitle>
            <AlertDescription>Confirm soon so that you do not lose it.</AlertDescription>
          </Alert>
          <BookingError>{error}</BookingError>
          <FlowActions>
            <Button loading={pending} className='mobile:min-h-11' onClick={handleConfirm}>
              Confirm booking
            </Button>
            <Button
              variant='outline'
              color='neutral'
              disabled={pending}
              className='mobile:min-h-11'
              onClick={goTo.bind(null, 'slot')}
            >
              Choose different slot
            </Button>
          </FlowActions>
        </BookingCard>
      );
    }

    if (step === 'reschedule' && onReschedule) {
      return (
        <RescheduleStep
          provider={provider}
          original={slot}
          duration={duration}
          reasons={rescheduleReasons}
          focusOnMount={moved}
          locale={locale}
          onCancel={goTo.bind(null, 'confirmed')}
          onSubmit={handleReschedule}
          today={today}
        />
      );
    }

    if (step === 'requested' && newSlot) {
      return (
        <BookingCard>
          <FlowHeader
            tone='pending'
            focusOnMount={moved}
            title='Reschedule requested'
            description='We have sent your request for a new time.'
          />
          <BookingDetails
            items={[
              ...(booking.reference ? [{ label: 'Reference', value: booking.reference }] : []),
              { label: 'Current time', value: when },
              { label: 'New time requested', value: formatSlot(newSlot, duration, locale) },
              { label: providerLabel, value: `${provider.name} · ${provider.speciality}` },
            ]}
          />
        </BookingCard>
      );
    }

    return (
      <BookingCard>
        <FlowHeader
          tone='success'
          focusOnMount={moved}
          title='Appointment confirmed'
          description={sentNote}
        />
        <BookingDetails
          items={[
            ...(booking.reference ? [{ label: 'Reference', value: booking.reference }] : []),
            { label: 'Date and time', value: when },
            { label: providerLabel, value: `${provider.name} · ${provider.speciality}` },
            { label: 'Office', value: office },
            ...(documents ? [{ label: 'Documents to carry', value: documents }] : []),
          ]}
        />
        {(booking.calendarHref || provider.directionsHref || onReschedule) && (
          <div className='mobile:flex-col flex flex-wrap justify-center gap-3 border-t border-neutral-100 pt-6'>
            {booking.calendarHref && (
              <Button asChild className='mobile:min-h-11' prefixIcon={<CalendarPlus aria-hidden />}>
                <a href={booking.calendarHref}>Add to calendar</a>
              </Button>
            )}
            {provider.directionsHref && (
              <Button
                asChild
                variant='outline'
                className='mobile:min-h-11'
                prefixIcon={<MapPin aria-hidden />}
              >
                <a href={provider.directionsHref}>Get directions</a>
              </Button>
            )}
            {onReschedule && (
              <Button
                variant='text'
                className='mobile:min-h-11'
                onClick={goTo.bind(null, 'reschedule')}
              >
                Reschedule
              </Button>
            )}
          </div>
        )}
      </BookingCard>
    );
  };

  return (
    <PortalShell header={header} footer={footer}>
      {breadcrumb && (step === 'providers' || step === 'slot') && (
        <div className='mb-6'>{breadcrumb}</div>
      )}
      {/* The key gives each step its own heading, so its focus effect runs. */}
      <div key={step}>{renderStep()}</div>
    </PortalShell>
  );
}

export type {
  IBookingProvider,
  IBookingRequest,
  IBookingResult,
  IConsultationBookingProps,
  IRescheduleRequest,
  TBookingStep,
};
export { ConsultationBooking };
