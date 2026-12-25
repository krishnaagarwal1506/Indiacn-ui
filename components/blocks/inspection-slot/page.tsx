'use client';

import { BASE } from '@/components/blocks/inspection-slot/data';
import { InspectionSlot } from '@/components/blocks/inspection-slot/inspection-slot';

/** Book a field inspection. Replace the sample data and handlers with your own. */
export default function Page() {
  return <InspectionSlot {...BASE} />;
}
