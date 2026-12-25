import { CircleQuestionMark, LayoutGrid, ListChecks, LogOut, Users } from 'lucide-react';

import { PortalHeader } from '@/components/blocks/portal-shell/portal-header';
import { Button } from '@/components/ui/button';

import type { IQueueApplication, TQueueStatus } from '@/components/blocks/officer-dashboard/types';

const HEADER = (
  <PortalHeader title='Revenue Services' subtitle='Revenue Department, Government of Maharashtra' />
);

const NAV = [
  { label: 'Dashboard', href: '#dashboard', icon: <LayoutGrid aria-hidden />, active: true },
  { label: 'My queue', href: '#queue', icon: <ListChecks aria-hidden /> },
  { label: 'Officers', href: '#officers', icon: <Users aria-hidden /> },
  { label: 'Help', href: '#help', icon: <CircleQuestionMark aria-hidden /> },
];

const USER = { name: 'Rahul Sharma', avatar: 'RS', description: 'Tahsildar, Pune' };

const SIGN_OUT = (
  <Button
    variant='text'
    color='neutral'
    prefixIcon={<LogOut aria-hidden />}
    className='min-h-11 justify-start'
  >
    Sign out
  </Button>
);

const OFFICERS = [
  { id: 'rs', name: 'Rahul Sharma' },
  { id: 'pn', name: 'Priya Nair' },
  { id: 'ak', name: 'Arjun Kulkarni' },
  { id: 'fs', name: 'Farida Shaikh' },
];

const VOLUME = [
  { label: '23 Feb', received: 42, decided: 38 },
  { label: '2 Mar', received: 51, decided: 40 },
  { label: '9 Mar', received: 47, decided: 49 },
  { label: '16 Mar', received: 58, decided: 44 },
  { label: '23 Mar', received: 64, decided: 52 },
  { label: '30 Mar', received: 39, decided: 47 },
  { label: '6 Apr', received: 55, decided: 50 },
];

/** Decided this week, for the key figures. */
const DECIDED = {
  value: 50,
  trend: { label: '3 more than last week', direction: 'up', tone: 'positive' },
} as const;

/** One row of the sample queue. */
function application(
  id: string,
  applicant: string,
  service: string,
  receivedOn: string,
  daysLeft: number,
  status: TQueueStatus,
  assignedTo?: string,
): IQueueApplication {
  return { id, applicant, service, receivedOn, daysLeft, status, assignedTo, href: `#${id}` };
}

const APPLICATIONS = [
  application(
    'INC-2026-MH-04127',
    'Ramesh Kumar',
    'Income Certificate',
    '2026-04-01',
    -2,
    'in-review',
    'Priya Nair',
  ),
  application('DOM-2026-MH-01022', 'Sunita Patil', 'Domicile Certificate', '2026-04-02', -1, 'new'),
  application(
    'INC-2026-MH-04139',
    'Imran Shaikh',
    'Income Certificate',
    '2026-04-03',
    0,
    'in-review',
    'Arjun Kulkarni',
  ),
  application(
    'LRU-2026-MH-00231',
    'Vijay Deshmukh',
    'Land Records Update',
    '2026-04-03',
    1,
    'awaiting-documents',
    'Farida Shaikh',
  ),
  application(
    'NCL-2026-MH-00874',
    'Kavita Jadhav',
    'Non-Creamy Layer Certificate',
    '2026-04-04',
    2,
    'new',
  ),
  application(
    'INC-2026-MH-04152',
    'Thomas Fernandes',
    'Income Certificate',
    '2026-04-06',
    4,
    'new',
  ),
  application(
    'DOM-2026-MH-01037',
    'Meena Iyer',
    'Domicile Certificate',
    '2026-04-07',
    5,
    'in-review',
    'Priya Nair',
  ),
  application('LRU-2026-MH-00244', 'Gurpreet Singh', 'Land Records Update', '2026-04-08', 9, 'new'),
  application('INC-2026-MH-04160', 'Asha Gaikwad', 'Income Certificate', '2026-04-09', 7, 'new'),
  application(
    'NCL-2026-MH-00881',
    'Nitin Pawar',
    'Non-Creamy Layer Certificate',
    '2026-04-09',
    8,
    'awaiting-documents',
    'Rahul Sharma',
  ),
  application(
    'DOM-2026-MH-00981',
    'Lakshmi Menon',
    'Domicile Certificate',
    '2026-03-24',
    0,
    'approved',
    'Rahul Sharma',
  ),
  application(
    'INC-2026-MH-04090',
    'Prakash Shinde',
    'Income Certificate',
    '2026-03-20',
    0,
    'rejected',
    'Farida Shaikh',
  ),
];

export { APPLICATIONS, DECIDED, HEADER, NAV, OFFICERS, SIGN_OUT, USER, VOLUME };
