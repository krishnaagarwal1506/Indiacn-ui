import { ApplicationTracker } from '@/components/blocks/application-tracker/application-tracker';
import { IN_REVIEW, BASE, SLA } from '@/components/blocks/application-tracker/data';

/** Where one application stands. Replace the sample data and handlers with your own. */
export default function Page() {
  return <ApplicationTracker {...BASE} status='under-review' stages={IN_REVIEW} sla={SLA} />;
}
