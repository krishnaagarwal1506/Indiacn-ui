'use client';

import {
  Bell,
  CircleQuestionMark,
  ClipboardList,
  GraduationCap,
  IndianRupee,
  LayoutGrid,
  LogOut,
  User,
  Wheat,
} from 'lucide-react';

import { type ICitizenApplication, MyApplications } from '@/components/blocks/my-applications';
import { Button } from '@/components/ui/button';

const NAV = [
  {
    label: 'My Applications',
    href: '#applications',
    icon: <LayoutGrid aria-hidden />,
    active: true,
  },
  { label: 'Pending Tasks', href: '#tasks', icon: <ClipboardList aria-hidden /> },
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

const DETAILS = [
  { label: 'Submitted date', value: '1 Apr 2026' },
  { label: 'Assigned officer', value: 'Rahul Sharma' },
  { label: 'Next step', value: 'Verification' },
  { label: 'Documents', value: 'ID proof, address proof' },
];

const DONE_DETAILS = [
  { label: 'Submitted date', value: '12 Feb 2026' },
  { label: 'Assigned officer', value: 'Rahul Sharma' },
  { label: 'Next step', value: 'Completed' },
];

/** An application that ended in a certificate. */
function issued(
  id: string,
  service: string,
  department: string,
  on: string,
  validTill?: string,
): ICitizenApplication {
  return {
    id,
    service,
    department,
    status: 'completed',
    issued: { on, validTill },
    details: DONE_DETAILS,
    downloadHref: `#download-${id}`,
  };
}

const APPLICATIONS: ICitizenApplication[] = [
  {
    id: 'PMS-2026-MH-02231',
    service: 'Post-Matric Scholarship',
    department: 'Social Welfare Department',
    status: 'active',
    icon: <GraduationCap />,
    sla: { label: '2 days overdue', statusLabel: 'Escalation available', status: 'error' },
    lastUpdated: '10 Apr 2026',
    details: DETAILS,
    action: { label: 'Escalation', actionLabel: 'Register grievance', href: '#grievance' },
    trackHref: '#track-PMS-2026-MH-02231',
    defaultOpen: true,
  },
  {
    id: 'INC-2026-MH-04127',
    service: 'Income Certificate',
    department: 'Revenue Department',
    status: 'needs-action',
    icon: <IndianRupee />,
    sla: { label: '4 days left', statusLabel: 'Action needed', status: 'error' },
    lastUpdated: '10 Apr 2026',
    details: DETAILS,
    action: { label: 'Action needed', actionLabel: 'Upload document', href: '#upload' },
    trackHref: '#track-INC-2026-MH-04127',
  },
  {
    id: 'RCR-2026-MH-00917',
    service: 'Ration Card Renewal',
    department: 'Food & Civil Supplies (PDS)',
    status: 'active',
    icon: <Wheat />,
    sla: { label: '8 days left', statusLabel: 'Under review', status: 'warning' },
    lastUpdated: '10 Apr 2026',
    details: DETAILS,
    trackHref: '#track-RCR-2026-MH-00917',
  },
  issued(
    'INC-2025-MH-03318',
    'Income Certificate',
    'Municipal Corporation',
    '5 Mar 2026',
    '5 Mar 2027',
  ),
  issued('DOM-2026-MH-00981', 'Domicile Certificate', 'Revenue Department', '27 Feb 2026'),
  issued('CST-2025-MH-07745', 'Caste Certificate', 'Social Welfare Department', '18 Dec 2025'),
  issued('BRT-2025-MH-01290', 'Birth Certificate', 'Municipal Corporation', '2 Nov 2025'),
  issued(
    'NCL-2025-MH-05562',
    'Non-Creamy Layer Certificate',
    'Revenue Department',
    '14 Oct 2025',
    '31 Mar 2026',
  ),
];

const POPULAR_SERVICES = [
  {
    name: 'Income Certificate',
    description: 'Proof of annual family income',
    href: '#start-income',
  },
  { name: 'Caste Certificate', description: 'SC / ST / OBC category proof', href: '#start-caste' },
  {
    name: 'Domicile Certificate',
    description: 'Proof of residence in the state',
    href: '#start-domicile',
  },
];

const SELECTED_IDS = ['PMS-2026-MH-02231', 'INC-2026-MH-04127', 'RCR-2026-MH-00917'];

/** Replace with a download, or a page that shows the chosen applications together. */
async function handleBulkAction() {
  return { error: 'This is a preview, so nothing was sent. Connect your own service here.' };
}

export function MyApplicationsDefault() {
  return (
    <MyApplications
      nav={NAV}
      user={USER}
      navFooter={SIGN_OUT}
      title='Good morning, Ramesh'
      applications={APPLICATIONS}
      onDownload={handleBulkAction}
      onTrack={handleBulkAction}
    />
  );
}

export function MyApplicationsBulkSelect() {
  return (
    <MyApplications
      nav={NAV}
      user={USER}
      navFooter={SIGN_OUT}
      title='Good morning, Ramesh'
      applications={APPLICATIONS}
      defaultSelectedIds={SELECTED_IDS}
      onDownload={handleBulkAction}
      onTrack={handleBulkAction}
    />
  );
}

export function MyApplicationsEmpty() {
  return (
    <MyApplications
      nav={NAV}
      user={USER}
      navFooter={SIGN_OUT}
      title='Good morning, Ramesh'
      applications={[]}
      popularServices={POPULAR_SERVICES}
      startHref='#services'
    />
  );
}
