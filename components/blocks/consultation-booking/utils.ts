import { formatSlotTime, type ITimeSlotDay, type ITimeSlotValue } from '@/components/ui/time-slot';

const OTHER_REASON = 'Other reason';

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

/** Whether the slot is still on offer. */
const isSlotFree = (days: ITimeSlotDay[], { date, time }: ITimeSlotValue) =>
  days.some(
    day =>
      !day.closed &&
      day.date.getTime() === date.getTime() &&
      day.slots?.some(slot => slot.time === time && slot.available > 0),
  );

export { OTHER_REASON, formatSlot, isSlotFree };
