import { type IStatusStep } from '@/components/blocks/status-updates/status-updates';

const STEPS: IStatusStep[] = [
  { title: 'Application Submitted', date: '07 Apr 2026, 10:24 AM', status: 'completed' },
  { title: 'Documents Verified', date: '10 Apr 2026, 02:15 PM', status: 'completed' },
  {
    title: 'Under Review',
    date: '11 Apr 2026 (Est)',
    status: 'active',
    description: 'A Revenue officer is reviewing your application.',
  },
  {
    title: 'Decision',
    date: '22 Apr 2026 (Est)',
    deadline: { label: '2 days remaining', statusLabel: 'Pending', status: 'warning' },
  },
];

const SLA = { value: 50, label: '8 days left', status: 'warning' } as const;

const UPDATE = {
  id: 'under-review',
  title: 'Application Under Review',
  description: 'Your Income Certificate application is now with a Revenue officer.',
};

export { STEPS, SLA, UPDATE };
