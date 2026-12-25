import { Banknote, ChartNoAxesCombined, CircleQuestionMark, FileText } from 'lucide-react';

import { PortalHeader } from '@/components/blocks/portal-shell/portal-header';

import type {
  IFundMonth,
  IPendingCertificate,
  ISchemeFund,
} from '@/components/blocks/fund-dashboard/types';

/* Sample figures, not real accounts. */

const HEADER = <PortalHeader title='Scheme Funds' subtitle='Finance Division' />;

const NAV = [
  {
    label: 'Overview',
    href: '#overview',
    icon: <ChartNoAxesCombined aria-hidden />,
    active: true,
  },
  { label: 'Releases', href: '#releases', icon: <Banknote aria-hidden /> },
  { label: 'Certificates', href: '#certificates', icon: <FileText aria-hidden /> },
  { label: 'Help', href: '#help', icon: <CircleQuestionMark aria-hidden /> },
];

const USER = { name: 'Suresh Rao', avatar: 'SR', description: 'Finance officer' };

const SCHEMES: ISchemeFund[] = [
  { id: 'scholarship', name: 'Post-matric scholarship', allocated: 420, released: 336, used: 301 },
  { id: 'housing', name: 'Rural housing', allocated: 1250, released: 940, used: 612.5 },
  { id: 'water', name: 'Village water supply', allocated: 860, released: 645, used: 548 },
  { id: 'skills', name: 'Skill training', allocated: 180, released: 90, used: 38 },
];

const MONTHS: IFundMonth[] = [
  { label: 'Oct', released: 310, used: 180 },
  { label: 'Nov', released: 220, used: 235 },
  { label: 'Dec', released: 405, used: 262 },
  { label: 'Jan', released: 286, used: 241 },
  { label: 'Feb', released: 390, used: 254 },
  { label: 'Mar', released: 400, used: 327.5 },
];

const CERTIFICATES: IPendingCertificate[] = [
  {
    id: 'uc-1',
    office: 'State housing department',
    scheme: 'Rural housing',
    amount: 210,
    due: '28 Feb 2026',
    late: true,
    href: '#uc-1',
  },
  {
    id: 'uc-2',
    office: 'State skills mission',
    scheme: 'Skill training',
    amount: 30,
    due: '15 Mar 2026',
    late: true,
    href: '#uc-2',
  },
  {
    id: 'uc-3',
    office: 'District water board',
    scheme: 'Village water supply',
    amount: 74.5,
    due: '30 Apr 2026',
    href: '#uc-3',
  },
];

export { CERTIFICATES, HEADER, MONTHS, NAV, SCHEMES, USER };
