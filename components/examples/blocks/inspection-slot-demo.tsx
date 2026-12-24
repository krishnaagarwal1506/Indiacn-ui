'use client';

import { type IInspectionSlotProps, InspectionSlot } from '@/components/blocks/inspection-slot';

import type { ITimeSlotDay, ITimeSlotValue } from '@/components/ui/time-slot';

const TODAY = new Date(2026, 3, 13);
const FIRST_DAY = 15;
const LAST_DAY = 24;

const TIMES = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
const COUNTS = [
  [6, 7, 1, 9, 3, 2, 2, 3],
  [4, 0, 5, 2, 6, 7, 0, 1],
  [2, 3, 0, 0, 8, 4, 5, 6],
];

/** Slots from 15 to 24 April 2026, with the weekend off. */
const DAYS: ITimeSlotDay[] = Array.from({ length: LAST_DAY - FIRST_DAY + 1 }, (_, index) => {
  const date = new Date(2026, 3, FIRST_DAY + index);
  if (date.getDay() === 0 || date.getDay() === 6) return { date, closed: 'weekly-off' };

  return {
    date,
    slots: TIMES.map((time, row) => ({ time, available: COUNTS[index % COUNTS.length][row] })),
  };
});

const SLOT: ITimeSlotValue = { date: new Date(2026, 3, 16), time: '11:00' };

/** Your app books the slot here and returns the reference from its server. */
const handleConfirm = () => ({ reference: 'INSP-2026-MH-04127' });
/** Your app sends the request here. */
const handleReschedule = () => {};
/** Your app makes the calendar file here. */
const handleAddToCalendar = () => {};

const BASE: IInspectionSlotProps = {
  serviceName: 'Income Certificate',
  applicationId: 'INC-2026-MH-04127',
  inspection: {
    type: 'Address verification',
    reason:
      'A revenue officer must verify your home address before your Income Certificate can be issued.',
    scheduleBy: '24 Apr 2026',
    location: '45 Patel Nagar, Kothrud, Pune 411038',
    mapHref: '#map',
  },
  inspector: { role: 'Revenue Inspector', office: 'Pune District Office' },
  days: DAYS,
  today: TODAY,
  slotMinutes: 30,
  sla: { value: 27, label: '11 days left', status: 'warning' },
  nextSteps: [
    'The inspector visits in the time slot you chose.',
    'You will get an SMS and an app reminder one day before the visit.',
    'You can follow the status at any time under My applications.',
  ],
  rescheduleReasons: [
    'Not available on this date',
    'Not available at this time',
    'Address has changed',
    'Other',
  ],
  rescheduleNote: 'Your current slot stays booked until the office accepts the new one.',
  contactHref: '#inspection-office',
  backHref: '#applications',
  onConfirm: handleConfirm,
  onReschedule: handleReschedule,
  onAddToCalendar: handleAddToCalendar,
};

export function InspectionSlotNotification() {
  return <InspectionSlot {...BASE} />;
}

export function InspectionSlotNotificationFull() {
  return <InspectionSlot {...BASE} layout='full' />;
}

export function InspectionSlotSelection() {
  return <InspectionSlot {...BASE} initialStep='slot' initialSlot={SLOT} />;
}

export function InspectionSlotConfirmation() {
  return <InspectionSlot {...BASE} initialStep='confirm' initialSlot={SLOT} />;
}

export function InspectionSlotConfirmed() {
  return (
    <InspectionSlot
      {...BASE}
      initialStep='confirmed'
      initialSlot={SLOT}
      initialReference='INSP-2026-MH-04127'
    />
  );
}

export function InspectionSlotReschedule() {
  return <InspectionSlot {...BASE} initialStep='reschedule' initialSlot={SLOT} />;
}

export function InspectionSlotAutoScheduled() {
  return <InspectionSlot {...BASE} officerSlot={SLOT} />;
}
