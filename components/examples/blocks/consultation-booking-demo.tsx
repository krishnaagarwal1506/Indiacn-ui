'use client';

import { ConsultationBooking } from '@/components/blocks/consultation-booking/consultation-booking';
import { DAYS, BOOKING, PROPS } from '@/components/blocks/consultation-booking/data';
import { type ITimeSlotValue } from '@/components/ui/time-slot';

export { default as ConsultationBookingProviders } from '@/components/blocks/consultation-booking/page';

const SLOT: ITimeSlotValue = { date: DAYS[3].date, time: '11:00' };

export function ConsultationBookingSlot() {
  return <ConsultationBooking {...PROPS} initialStep='slot' initialProviderId='sharma' />;
}

export function ConsultationBookingSummary() {
  return (
    <ConsultationBooking
      {...PROPS}
      initialStep='summary'
      initialProviderId='sharma'
      initialSlot={SLOT}
      holdMinutes={5}
    />
  );
}

export function ConsultationBookingConfirmed() {
  return (
    <ConsultationBooking
      {...PROPS}
      initialStep='confirmed'
      initialProviderId='sharma'
      initialSlot={SLOT}
      initialBooking={BOOKING}
    />
  );
}

export function ConsultationBookingReschedule() {
  return (
    <ConsultationBooking
      {...PROPS}
      initialStep='reschedule'
      initialProviderId='sharma'
      initialSlot={SLOT}
      initialBooking={BOOKING}
    />
  );
}
