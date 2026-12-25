import { formatSlotTime } from '@/components/ui/time-slot';

/*
 * UX4G 3.4 Status Tracker / Inspection & Test Slot: notification, slot selection, confirmation,
 * confirmed, reschedule, and a slot the officer picked. UX4G embeds Google Maps on the
 * confirmation; here it is a link, so no address goes to a third party before the person asks.
 */

const MINUTES_IN_HOUR = 60;

const LOCALE = 'en-IN';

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

export { formatSlotDate, formatSlotRange };
