'use client';

import {
  Bell,
  CalendarCheck,
  CircleQuestionMark,
  ClipboardList,
  CloudUpload,
  IndianRupee,
  LayoutGrid,
  LogOut,
  ScanFace,
  User,
} from 'lucide-react';

import { type IPendingTask, PendingTasks } from '@/components/blocks/pending-tasks';
import { Button } from '@/components/ui/button';

const NAV = [
  { label: 'My Applications', href: '#applications', icon: <LayoutGrid aria-hidden /> },
  { label: 'Pending Tasks', href: '#tasks', icon: <ClipboardList aria-hidden />, active: true },
  { label: 'Notifications', href: '#notifications', icon: <Bell aria-hidden /> },
  { label: 'Profile', href: '#profile', icon: <User aria-hidden /> },
  { label: 'Help', href: '#help', icon: <CircleQuestionMark aria-hidden /> },
];

const USER = { name: 'Ramesh Kumar', avatar: 'RK' };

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

const TASKS: IPendingTask[] = [
  {
    id: 'income-proof',
    title: 'Upload income proof',
    description: 'Income Certificate · INC-2026-MH-04127',
    status: 'pending',
    due: { label: 'Overdue by 2 days', urgency: 'overdue' },
    action: { label: 'Upload now', href: '#upload' },
    icon: <CloudUpload />,
    details: [
      { label: 'Deadline', value: '10 Apr 2026' },
      { label: 'Department', value: 'Revenue Department' },
      { label: 'Reference', value: 'INC-2026-MH-04127' },
    ],
    supportHref: '#support',
    defaultOpen: true,
  },
  {
    id: 'birth-fee',
    title: 'Pay application fee',
    description: 'Birth Certificate · ₹50 application fee',
    status: 'pending',
    due: { label: 'Due in 5 days', urgency: 'soon' },
    action: { label: 'Pay now', href: '#pay' },
    icon: <IndianRupee />,
    details: [
      { label: 'Deadline', value: '17 Apr 2026' },
      { label: 'Department', value: 'Municipal Corporation' },
      { label: 'Reference', value: 'BRT-2026-MH-01934' },
    ],
    supportHref: '#support',
  },
  {
    id: 'inspection',
    title: 'Schedule field inspection',
    description: 'Land Records Update · LRU-2026-MH-00231',
    status: 'pending',
    due: { label: 'Due in 9 days', urgency: 'later' },
    action: { label: 'Schedule slot', href: '#slot' },
    icon: <CalendarCheck />,
    details: [
      { label: 'Deadline', value: '21 Apr 2026' },
      { label: 'Department', value: 'Revenue Department' },
      { label: 'Reference', value: 'LRU-2026-MH-00231' },
    ],
    supportHref: '#support',
  },
  {
    id: 'ekyc',
    title: 'Aadhaar e-KYC verification',
    description: 'Ration Card Renewal · RCR-2026-MH-00917',
    status: 'approved',
    due: { label: 'Completed', urgency: 'done' },
    action: { label: 'View receipt', href: '#receipt' },
    icon: <ScanFace />,
    details: [
      { label: 'Completed on', value: '12 Apr 2026' },
      { label: 'Department', value: 'Food & Civil Supplies (PDS)' },
      { label: 'Reference', value: 'RCR-2026-MH-00917' },
    ],
    supportHref: '#support',
  },
];

export function PendingTasksDefault() {
  return (
    <PendingTasks
      nav={NAV}
      user={USER}
      navFooter={SIGN_OUT}
      tasks={TASKS}
      overdueMessage='Upload income proof for your Income Certificate before your application is rejected.'
      completedTitle='Completed today'
    />
  );
}

export function PendingTasksEmpty() {
  return <PendingTasks nav={NAV} user={USER} navFooter={SIGN_OUT} tasks={[]} />;
}
