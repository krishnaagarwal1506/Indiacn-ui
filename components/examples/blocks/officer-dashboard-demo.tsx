'use client';

import {
  CircleCheck,
  CircleQuestionMark,
  Clock,
  Inbox,
  LayoutGrid,
  ListChecks,
  LogOut,
  TriangleAlert,
  Users,
} from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';

import {
  type IQueueApplication,
  OfficerDashboard,
  type TQueueStatus,
} from '@/components/blocks/officer-dashboard';
import { PortalHeader } from '@/components/blocks/portal-shell';
import { Button } from '@/components/ui/button';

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

const STATUS_LABELS: Record<TQueueStatus, string> = {
  new: 'New',
  'in-review': 'In review',
  'awaiting-documents': 'Awaiting documents',
  approved: 'Approved',
  rejected: 'Rejected',
};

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

/** Works on state in the browser. Replace each handler with a call to your server. */
function OfficerDemo({ initial }: { initial: IQueueApplication[] }) {
  const [applications, setApplications] = useState(initial);

  const count = (matches: (item: IQueueApplication) => boolean) =>
    applications.filter(matches).length;
  const breached = count(
    ({ status, daysLeft }) => daysLeft < 0 && status !== 'approved' && status !== 'rejected',
  );

  const stats = [
    { value: count(({ status }) => status === 'new'), label: 'New', icon: <Inbox /> },
    { value: count(({ status }) => status === 'in-review'), label: 'In review', icon: <Clock /> },
    { value: breached, label: 'SLA breached', icon: <TriangleAlert />, attention: breached > 0 },
    {
      value: 50,
      label: 'Decided this week',
      icon: <CircleCheck />,
      trend: {
        label: '3 more than last week',
        direction: 'up' as const,
        tone: 'positive' as const,
      },
    },
  ];

  const statusCounts = useMemo(
    () =>
      Object.entries(STATUS_LABELS).map(([status, label]) => ({
        label,
        count: applications.filter(item => item.status === status).length,
      })),
    [applications],
  );

  const handleAssign = useCallback((ids: string[], officerId: string) => {
    const assignedTo = OFFICERS.find(({ id }) => id === officerId)?.name;
    setApplications(items =>
      items.map(item => (ids.includes(item.id) ? { ...item, assignedTo } : item)),
    );
  }, []);

  const rowActions = useMemo(
    () => [
      {
        label: 'Ask for documents',
        onSelect: ({ id }: IQueueApplication) => {
          setApplications(items =>
            items.map(item => (item.id === id ? { ...item, status: 'awaiting-documents' } : item)),
          );
          return { message: `${id} is now awaiting documents.` };
        },
      },
    ],
    [],
  );

  return (
    <OfficerDashboard
      header={HEADER}
      nav={NAV}
      user={USER}
      navFooter={SIGN_OUT}
      title='Applications'
      description='Revenue Department, Pune office. Updated 12 Apr 2026, 10:00 am.'
      stats={stats}
      volume={VOLUME}
      statusCounts={statusCounts}
      applications={applications}
      officers={OFFICERS}
      rowActions={rowActions}
      pageSize={5}
      onAssign={handleAssign}
    />
  );
}

export function OfficerDashboardDefault() {
  return <OfficerDemo initial={APPLICATIONS} />;
}

export function OfficerDashboardEmptyQueue() {
  return <OfficerDemo initial={[]} />;
}
