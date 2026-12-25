import { type IApplicationTrackerProps } from '@/components/blocks/application-tracker/application-tracker';
import { type ITrackerStage } from '@/components/blocks/application-tracker/types';

const SUBMITTED: ITrackerStage = {
  title: 'Application submitted',
  date: '07 Apr 2026, 10:24 AM',
  status: 'completed',
};

const VERIFIED: ITrackerStage = {
  title: 'Documents verified',
  date: '08 Apr 2026, 11:33 AM',
  status: 'completed',
};

const REVIEW: ITrackerStage = {
  title: 'Officer review',
  date: '10 Apr 2026, 11:33 AM',
  status: 'active',
};

const IN_REVIEW: ITrackerStage[] = [
  SUBMITTED,
  VERIFIED,
  REVIEW,
  {
    title: 'Certificate issued',
    date: 'Expected 22 Apr 2026',
    status: 'pending',
    note: '11 days remaining',
  },
];

const BASE: Pick<IApplicationTrackerProps, 'serviceName' | 'applicationId' | 'backHref'> = {
  serviceName: 'Income Certificate',
  applicationId: 'INC-2026-MH-04127',
  backHref: '#applications',
};

const SLA = { value: 27, label: '11 days left' };

export { SUBMITTED, VERIFIED, REVIEW, IN_REVIEW, BASE, SLA };
