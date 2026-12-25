import { CircleQuestionMark, IndianRupee, LayoutGrid, Ticket } from 'lucide-react';

import { PortalHeader } from '@/components/blocks/portal-shell/portal-header';

import type { ICollection, IToken } from '@/components/blocks/service-centre-dashboard/types';

/* Sample data. */

const HEADER = <PortalHeader title='Citizen Service Centre' subtitle='Ward 12 office' />;

const NAV = [
  { label: 'Counter', href: '#counter', icon: <LayoutGrid aria-hidden />, active: true },
  { label: 'Tokens', href: '#tokens', icon: <Ticket aria-hidden /> },
  { label: 'Collections', href: '#collections', icon: <IndianRupee aria-hidden /> },
  { label: 'Help', href: '#help', icon: <CircleQuestionMark aria-hidden /> },
];

const USER = { name: 'Lakshmi Pillai', avatar: 'LP', description: 'Operator, counter 3' };

const TOKENS: IToken[] = [
  { id: 'A-014', service: 'Income Certificate', takenAt: '10:02 am', status: 'serving' },
  { id: 'A-015', service: 'Aadhaar update', takenAt: '10:05 am', status: 'waiting' },
  { id: 'A-016', service: 'Property tax', takenAt: '10:09 am', status: 'waiting' },
  {
    id: 'A-017',
    service: 'Pension',
    takenAt: '10:11 am',
    status: 'waiting',
    priority: true,
  },
  { id: 'A-018', service: 'Income Certificate', takenAt: '10:16 am', status: 'waiting' },
  { id: 'A-019', service: 'Property tax', takenAt: '10:20 am', status: 'waiting' },
];

/** Slips that were finished before the list above starts. */
const SERVED_EARLIER = 13;

const AVERAGE_WAIT = 11;

const COLLECTIONS: ICollection[] = [
  { id: 'income', service: 'Income Certificate', count: 5, amount: 250 },
  { id: 'aadhaar', service: 'Aadhaar update', count: 4, amount: 200 },
  { id: 'tax', service: 'Property tax', count: 3, amount: 18450 },
];

export { AVERAGE_WAIT, COLLECTIONS, HEADER, NAV, SERVED_EARLIER, TOKENS, USER };
