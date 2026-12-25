'use client';

import { GRIEVANCE, STAGES, stagesAt, OPEN, SLA } from '@/components/blocks/grievance-tracker/data';
import { GrievanceTracker } from '@/components/blocks/grievance-tracker/grievance-tracker';

export { default as GrievanceTrackerOverview } from '@/components/blocks/grievance-tracker/page';

const REOPEN_REASONS = [
  'Issue not resolved satisfactorily',
  'Certificate has wrong details',
  'Certificate not received',
  'Other',
];

const REOPEN_NOTE = 'You have 30 days from the resolution date to reopen this complaint.';

/** Your app calls its server here and returns `error` if it fails. */
const handleServerAction = () => {};

const RESOLVED = {
  grievance: GRIEVANCE,
  status: 'resolved',
  stages: stagesAt(STAGES.length),
  resolution: 'Grievance resolved on 14 Apr 2026. Your certificate has been issued.',
  reopenReasons: REOPEN_REASONS,
  reopenNote: REOPEN_NOTE,
  onSatisfied: handleServerAction,
  onReopen: handleServerAction,
  backHref: '#grievances',
} as const;

const SLA_EARLY = { value: 50, label: '6 days left' } as const;

export function GrievanceTrackerOverviewFull() {
  return (
    <GrievanceTracker {...OPEN} layout='full' status='in-progress' stages={stagesAt(3)} sla={SLA} />
  );
}

export function GrievanceTrackerTimeline() {
  return (
    <GrievanceTracker
      {...OPEN}
      initialView='timeline'
      status='in-progress'
      stages={stagesAt(3)}
      sla={SLA}
    />
  );
}

export function GrievanceTrackerOfficer() {
  return (
    <GrievanceTracker
      {...OPEN}
      grievance={{ ...GRIEVANCE, currentStage: 'Grievance Officer' }}
      levels={undefined}
      initialView='officer'
      status='assigned'
      stages={stagesAt(2)}
      sla={SLA_EARLY}
    />
  );
}

export function GrievanceTrackerEscalation() {
  return (
    <GrievanceTracker
      {...OPEN}
      initialView='escalation'
      status='escalated'
      stages={stagesAt(3)}
      sla={SLA}
    />
  );
}

export function GrievanceTrackerFeedback() {
  return <GrievanceTracker {...RESOLVED} />;
}

export function GrievanceTrackerReopen() {
  return <GrievanceTracker {...RESOLVED} initialView='reopen' />;
}

export function GrievanceTrackerReopened() {
  return (
    <GrievanceTracker {...OPEN} initialView='reopen-sent' status='reopened' stages={stagesAt(3)} />
  );
}
