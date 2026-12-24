'use client';

import { ChevronRight } from 'lucide-react';

import {
  ConsultationBooking,
  type IBookingProvider,
  type IConsultationBookingProps,
} from '@/components/blocks/consultation-booking';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

import type { ITimeSlotDay, ITimeSlotValue } from '@/components/ui/time-slot';

const TIMES = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

const COUNTS = [
  [4, 6, 0, 0, 10, 5, 5, 0],
  [5, 0, 9, 5, 2, 6, 10, 0],
  [6, 6, 10, 8, 10, 7, 2, 8],
  [7, 2, 2, 2, 3, 0, 0, 10],
];

const FIRST_DAY = 13;
const DAY_COUNT = 14;

/** Two weeks from Monday 13 April 2026, with the weekend off and one public holiday. */
const DAYS: ITimeSlotDay[] = Array.from({ length: DAY_COUNT }, (_, index) => {
  const date = new Date(2026, 3, FIRST_DAY + index);
  if (date.getDate() === 14) return { date, closed: 'holiday', closedReason: 'Ambedkar Jayanti' };
  if (date.getDay() === 0 || date.getDay() === 6) return { date, closed: 'weekly-off' };
  const counts = COUNTS[index % COUNTS.length];
  return { date, slots: TIMES.map((time, slot) => ({ time, available: counts[slot] })) };
});

const TODAY = new Date(2026, 3, FIRST_DAY);
const SLOT: ITimeSlotValue = { date: DAYS[3].date, time: '11:00' };

const PROVIDERS: IBookingProvider[] = [
  {
    id: 'sharma',
    name: 'Adv. M. Sharma',
    speciality: 'Family Law',
    experience: '12 yrs experience',
    languages: ['Hindi', 'Marathi', 'English'],
    office: 'Block C, Room 12',
    directionsHref: '#directions',
    days: DAYS,
  },
  {
    id: 'iyer',
    name: 'Adv. R. Iyer',
    speciality: 'Civil & Property Law',
    experience: '18 yrs experience',
    languages: ['English', 'Marathi', 'Tamil'],
    office: 'Block C, Room 14',
    directionsHref: '#directions',
    days: DAYS.slice(0, 7),
  },
  {
    id: 'nair',
    name: 'Adv. P. Nair',
    speciality: 'Labour & Employment Law',
    experience: '9 yrs experience',
    languages: ['Hindi', 'Malayalam', 'English'],
    office: 'Block D, Room 3',
    days: DAYS.slice(5, 7),
  },
];

const BOOKING = { reference: 'APPT-2026-04127', calendarHref: '#calendar' };

/** Stands in for the booking service. */
const confirmBooking = () => BOOKING;
/** Stands in for the reschedule service. */
const requestReschedule = () => ({});

const BREADCRUMB = (
  <Breadcrumb>
    <BreadcrumbList>
      <BreadcrumbItem>
        <BreadcrumbLink href='#home'>Home</BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator>
        <ChevronRight />
      </BreadcrumbSeparator>
      <BreadcrumbItem>
        <BreadcrumbLink href='#legal-aid'>Legal Aid</BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator>
        <ChevronRight />
      </BreadcrumbSeparator>
      <BreadcrumbItem>
        <BreadcrumbPage>Advocates</BreadcrumbPage>
      </BreadcrumbItem>
    </BreadcrumbList>
  </Breadcrumb>
);

const PROPS: IConsultationBookingProps = {
  providers: PROVIDERS,
  authority: 'District Legal Services Authority, Pune',
  providerNoun: 'an advocate',
  providerLabel: 'Advocate',
  documents: 'Aadhaar, case papers, ID proof',
  breadcrumb: BREADCRUMB,
  today: TODAY,
  onConfirm: confirmBooking,
  onReschedule: requestReschedule,
};

export function ConsultationBookingProviders() {
  return <ConsultationBooking {...PROPS} />;
}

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
