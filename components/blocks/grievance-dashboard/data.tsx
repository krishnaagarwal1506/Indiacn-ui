import { ChartNoAxesCombined, CircleQuestionMark, Inbox, TriangleAlert } from 'lucide-react';

import { PortalHeader } from '@/components/blocks/portal-shell/portal-header';

import type {
  IEscalatedGrievance,
  IGrievanceCategory,
  IGrievanceOffice,
} from '@/components/blocks/grievance-dashboard/types';

/* Sample figures, not real statistics. */

const HEADER = <PortalHeader title='Grievance Cell' subtitle='District administration' />;

const NAV = [
  {
    label: 'Overview',
    href: '#overview',
    icon: <ChartNoAxesCombined aria-hidden />,
    active: true,
  },
  { label: 'All grievances', href: '#all', icon: <Inbox aria-hidden /> },
  { label: 'Escalations', href: '#escalations', icon: <TriangleAlert aria-hidden /> },
  { label: 'Help', href: '#help', icon: <CircleQuestionMark aria-hidden /> },
];

const USER = { name: 'Anil Deshmukh', avatar: 'AD', description: 'Nodal officer' };

/** Use the limit your own rules set. */
const LIMIT_DAYS = 21;

const CLOSED = {
  value: 214,
  trend: { label: '18 more than last month', direction: 'up', tone: 'positive' },
} as const;

const CATEGORIES: IGrievanceCategory[] = [
  { label: 'Water supply', open: 64 },
  { label: 'Certificates', open: 47 },
  { label: 'Pension', open: 38 },
  { label: 'Roads', open: 31 },
  { label: 'Ration card', open: 22 },
  { label: 'Other', open: 14 },
];

const OFFICES: IGrievanceOffice[] = [
  { id: 'water', name: 'Water Supply Department', open: 64, overdue: 19, averageDays: 27 },
  { id: 'revenue', name: 'Revenue Department', open: 47, overdue: 6, averageDays: 14 },
  { id: 'welfare', name: 'Social Welfare Department', open: 38, overdue: 9, averageDays: 23 },
  { id: 'works', name: 'Public Works Department', open: 31, overdue: 4, averageDays: 19 },
  { id: 'food', name: 'Food and Civil Supplies', open: 36, overdue: 2, averageDays: 11 },
];

const ESCALATED: IEscalatedGrievance[] = [
  {
    id: 'GRV-2026-01877',
    subject: 'No water supply for nine days',
    office: 'Water Supply Department',
    daysOver: 12,
    level: 'Level 3: District collector',
    href: '#GRV-2026-01877',
  },
  {
    id: 'GRV-2026-01932',
    subject: 'Pension stopped without notice',
    office: 'Social Welfare Department',
    daysOver: 6,
    level: 'Level 2: Appellate officer',
    href: '#GRV-2026-01932',
  },
  {
    id: 'GRV-2026-01990',
    subject: 'Wrong name on income certificate',
    office: 'Revenue Department',
    daysOver: 1,
    level: 'Level 2: Appellate officer',
    href: '#GRV-2026-01990',
  },
];

export { CATEGORIES, CLOSED, ESCALATED, HEADER, LIMIT_DAYS, NAV, OFFICES, USER };
