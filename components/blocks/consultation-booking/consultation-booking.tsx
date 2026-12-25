'use client';

import { CalendarPlus, MapPin } from 'lucide-react';
import { ReactNode, useState } from 'react';

import {
  BookingCard,
  BookingDetails,
  BookingError,
} from '@/components/blocks/consultation-booking/booking-card';
import { ProviderCard } from '@/components/blocks/consultation-booking/provider-card';
import { RescheduleStep } from '@/components/blocks/consultation-booking/reschedule-step';
import { SlotStep } from '@/components/blocks/consultation-booking/slot-step';
import {
  formatSlot,
  isSlotFree,
  OTHER_REASON,
} from '@/components/blocks/consultation-booking/utils';
import { FlowActions, FlowHeader } from '@/components/blocks/portal-shell/flow-shell';
import { PortalShell } from '@/components/blocks/portal-shell/portal-shell';
import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

import type { IBookingProvider } from '@/components/blocks/consultation-booking/types';
import type { ITimeSlotValue } from '@/components/ui/time-slot';

const DEFAULT_DURATION = 30;

const DEFAULT_LOCALE = 'en-IN';

const DEFAULT_REASONS = ['Schedule conflict', 'Personal emergency', OTHER_REASON];

const FAILED = 'Something went wrong. Please try again.';

type TBookingStep = 'providers' | 'slot' | 'summary' | 'confirmed' | 'reschedule' | 'requested';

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
          // A slot that was taken in the meantime cannot be chosen again.
          value={slot && isSlotFree(provider.days, slot) ? slot : null}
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
  IBookingRequest,
  IBookingResult,
  IConsultationBookingProps,
  IRescheduleRequest,
  TBookingStep,
};
export { ConsultationBooking };
