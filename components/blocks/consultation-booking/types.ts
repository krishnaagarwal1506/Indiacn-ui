import type { ITimeSlotDay } from '@/components/ui/time-slot';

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

export type { IBookingProvider };
