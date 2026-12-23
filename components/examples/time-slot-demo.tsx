'use client';

import { useState } from 'react';

import {
  TimeSlotCompact,
  TimeSlotWeekly,
  type ITimeSlotDay,
  type ITimeSlotValue,
} from '@/components/ui/time-slot';

const TIMES = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30'];

const COUNTS = [
  [4, 6, 0, 0, 10, 5],
  [5, 0, 9, 5, 2, 6],
  [6, 6, 10, 8, 10, 7],
  [7, 2, 1, 2, 3, 0],
];

/** Slots for a day from a row of counts. */
const slotsFrom = (counts: number[]) =>
  TIMES.map((time, index) => ({ time, available: counts[index] }));

const WEEK: ITimeSlotDay[] = [
  { date: new Date(2026, 3, 13), slots: slotsFrom(COUNTS[0]) },
  { date: new Date(2026, 3, 14), closed: 'holiday', closedReason: 'Ambedkar Jayanti' },
  { date: new Date(2026, 3, 15), slots: slotsFrom(COUNTS[1]) },
  { date: new Date(2026, 3, 16), slots: slotsFrom(COUNTS[2]) },
  { date: new Date(2026, 3, 17), slots: slotsFrom(COUNTS[3]) },
  { date: new Date(2026, 3, 18), closed: 'weekly-off' },
  { date: new Date(2026, 3, 19), closed: 'weekly-off' },
];

const MONTH: ITimeSlotDay[] = Array.from({ length: 30 }, (_, index) => {
  const date = new Date(2026, 3, index + 1);
  if (index + 1 === 14) return { date, closed: 'holiday', closedReason: 'Ambedkar Jayanti' };
  if (date.getDay() === 0 || date.getDay() === 6) return { date, closed: 'weekly-off' };
  if (index + 1 === 22) return { date, slots: [] };

  return { date, slots: slotsFrom(COUNTS[index % COUNTS.length]) };
});

const TODAY = new Date(2026, 3, 13);

export function TimeSlotWeeklyDemo() {
  const [value, setValue] = useState<ITimeSlotValue | null>(null);
  const handleCancel = () => setValue(null);
  const handleConfirm = () => {};

  return (
    <TimeSlotWeekly
      aria-label='Biometric appointment'
      days={WEEK}
      today={TODAY}
      value={value}
      onValueChange={setValue}
      onCancel={handleCancel}
      onConfirm={handleConfirm}
    />
  );
}

export function TimeSlotCompactDemo() {
  const [value, setValue] = useState<ITimeSlotValue | null>(null);
  const handleCancel = () => setValue(null);
  const handleConfirm = () => {};

  return (
    <TimeSlotCompact
      aria-label='Biometric appointment'
      days={MONTH}
      today={TODAY}
      value={value}
      onValueChange={setValue}
      onCancel={handleCancel}
      onConfirm={handleConfirm}
    />
  );
}
