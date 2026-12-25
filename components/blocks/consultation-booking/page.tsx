'use client';

import { ConsultationBooking } from '@/components/blocks/consultation-booking/consultation-booking';
import { PROPS } from '@/components/blocks/consultation-booking/data';

/** Book an appointment. Replace the sample data and handlers with your own. */
export default function Page() {
  return <ConsultationBooking {...PROPS} />;
}
