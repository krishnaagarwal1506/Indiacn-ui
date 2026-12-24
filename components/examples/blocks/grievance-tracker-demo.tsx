'use client';

import {
  GrievanceTracker,
  type IGrievance,
  type IGrievanceLevel,
  type IGrievanceOfficer,
} from '@/components/blocks/grievance-tracker';

import type { ITrackerStage } from '@/components/blocks/application-tracker';

const GRIEVANCE: IGrievance = {
  title: 'Delay in certificate issuance',
  id: 'GRV-2026-MH-04127',
  category: 'Certificate issuance',
  lodgedOn: '02 Apr 2026',
  against: 'Revenue Department, Pune',
  currentStage: 'District Officer',
};

const OFFICER: IGrievanceOfficer = {
  role: 'District Grievance Officer',
  office: 'Revenue Department, Pune',
  contact: '020-2612-XXXX',
  since: '08 Apr 2026',
  note: 'Officers are shown by designation only, never by personal name.',
};

const LEVELS: IGrievanceLevel[] = [
  {
    officer: 'District Grievance Officer',
    office: 'Revenue Department, Pune',
    due: '14 Apr 2026',
    status: 'current',
    note: 'Active since 10 Apr 2026.',
  },
  {
    officer: 'State Appellate Authority',
    status: 'upcoming',
    note: 'Takes over if level 1 misses its due date.',
  },
  {
    officer: 'CPGRAMS (national portal)',
    status: 'upcoming',
    note: 'Final escalation level.',
  },
];

const STAGES = [
  ['Grievance lodged', '02 Apr 2026'],
  ['Assigned to grievance officer', '08 Apr 2026, 11:33 AM'],
  ['Under review by officer', '08 Apr 2026, 03:15 PM'],
  ['Escalated to District Officer', '10 Apr 2026'],
  ['Resolution issued', '14 Apr 2026'],
] as const;

/** The journey with the stage at `active` under way. Later dates are estimates. */
const stagesAt = (active: number): ITrackerStage[] =>
  STAGES.map(([title, date], index) => ({
    title,
    date: index > active ? `Expected ${date.slice(0, 11)}` : date,
    status: index < active ? 'completed' : index === active ? 'active' : 'pending',
  }));

const REOPEN_REASONS = [
  'Issue not resolved satisfactorily',
  'Certificate has wrong details',
  'Certificate not received',
  'Other',
];
const REOPEN_NOTE = 'You have 30 days from the resolution date to reopen this complaint.';

/** Your app calls its server here and returns `error` if it fails. */
const handleServerAction = () => {};

const OPEN = {
  grievance: GRIEVANCE,
  officer: OFFICER,
  levels: LEVELS,
  backHref: '#grievances',
};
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

const SLA = { value: 67, label: '4 days left', status: 'warning' } as const;
const SLA_EARLY = { value: 50, label: '6 days left' } as const;

export function GrievanceTrackerOverview() {
  return <GrievanceTracker {...OPEN} status='in-progress' stages={stagesAt(3)} sla={SLA} />;
}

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
