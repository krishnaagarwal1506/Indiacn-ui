import { ChartNoAxesCombined, CircleQuestionMark, FileText, MapPinned } from 'lucide-react';

import { PortalHeader } from '@/components/blocks/portal-shell/portal-header';

import type { IEnrolmentMonth, IStateEnrolment } from '@/components/blocks/scheme-dashboard/types';

/* Sample figures, not real statistics. */

const HEADER = <PortalHeader title='Scheme Monitoring' subtitle='Ministry of Public Services' />;

const NAV = [
  {
    label: 'Overview',
    href: '#overview',
    icon: <ChartNoAxesCombined aria-hidden />,
    active: true,
  },
  { label: 'States', href: '#states', icon: <MapPinned aria-hidden /> },
  { label: 'Reports', href: '#reports', icon: <FileText aria-hidden /> },
  { label: 'Help', href: '#help', icon: <CircleQuestionMark aria-hidden /> },
];

const USER = { name: 'Meera Iyer', avatar: 'MI', description: 'Programme director' };

const STATES: IStateEnrolment[] = [
  { code: 'AP', name: 'Andhra Pradesh', enrolled: 412000, target: 560000 },
  { code: 'AS', name: 'Assam', enrolled: 188000, target: 410000 },
  { code: 'BR', name: 'Bihar', enrolled: 436000, target: 1120000 },
  { code: 'CG', name: 'Chhattisgarh', enrolled: 171000, target: 300000 },
  { code: 'DL', name: 'Delhi', enrolled: 154000, target: 190000 },
  { code: 'GJ', name: 'Gujarat', enrolled: 498000, target: 640000 },
  { code: 'HR', name: 'Haryana', enrolled: 201000, target: 290000 },
  { code: 'HP', name: 'Himachal Pradesh', enrolled: 66000, target: 74000 },
  { code: 'JH', name: 'Jharkhand', enrolled: 158000, target: 380000 },
  { code: 'KA', name: 'Karnataka', enrolled: 571000, target: 660000 },
  { code: 'KL', name: 'Kerala', enrolled: 318000, target: 340000 },
  { code: 'MP', name: 'Madhya Pradesh', enrolled: 463000, target: 800000 },
  { code: 'MH', name: 'Maharashtra', enrolled: 902000, target: 1150000 },
  { code: 'OD', name: 'Odisha', enrolled: 288000, target: 450000 },
  { code: 'PB', name: 'Punjab', enrolled: 197000, target: 300000 },
  { code: 'RJ', name: 'Rajasthan', enrolled: 441000, target: 780000 },
  { code: 'TN', name: 'Tamil Nadu', enrolled: 688000, target: 760000 },
  { code: 'TS', name: 'Telangana', enrolled: 296000, target: 390000 },
  { code: 'UP', name: 'Uttar Pradesh', enrolled: 1040000, target: 2180000 },
  { code: 'WB', name: 'West Bengal', enrolled: 512000, target: 930000 },
];

/** In lakh. */
const MONTHS: IEnrolmentMonth[] = [
  { label: 'Oct', enrolled: 9, planned: 12 },
  { label: 'Nov', enrolled: 21, planned: 26 },
  { label: 'Dec', enrolled: 35, planned: 42 },
  { label: 'Jan', enrolled: 48, planned: 58 },
  { label: 'Feb', enrolled: 62, planned: 74 },
  { label: 'Mar', enrolled: 80, planned: 90 },
];

export { HEADER, MONTHS, NAV, STATES, USER };
