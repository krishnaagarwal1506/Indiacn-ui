import { type ITrackerStage } from '@/components/blocks/application-tracker/types';
import {
  type IGrievance,
  type IGrievanceLevel,
} from '@/components/blocks/grievance-tracker/grievance-tracker';
import { type IGrievanceOfficer } from '@/components/blocks/grievance-tracker/types';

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

const OPEN = {
  grievance: GRIEVANCE,
  officer: OFFICER,
  levels: LEVELS,
  backHref: '#grievances',
};

const SLA = { value: 67, label: '4 days left', status: 'warning' } as const;

export { GRIEVANCE, STAGES, stagesAt, OPEN, SLA };
