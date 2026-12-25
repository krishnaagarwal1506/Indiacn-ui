'use client';

import { stagesAt, OPEN, SLA } from '@/components/blocks/grievance-tracker/data';
import { GrievanceTracker } from '@/components/blocks/grievance-tracker/grievance-tracker';

/** Where one grievance stands. Replace the sample data and handlers with your own. */
export default function Page() {
  return <GrievanceTracker {...OPEN} status='in-progress' stages={stagesAt(3)} sla={SLA} />;
}
