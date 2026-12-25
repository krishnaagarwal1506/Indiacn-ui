import type { INotice } from '@/components/blocks/notice-board/types';
import type { IPortalHeaderProps } from '@/components/blocks/portal-shell/portal-header';

/* Sample notices. */

const HEADER: IPortalHeaderProps = {
  title: 'Department of Public Works',
  subtitle: 'Sample department website',
  homeHref: '#home',
  links: [
    { label: 'Home', href: '#home' },
    { label: 'Services', href: '#services' },
    { label: 'Notices', href: '#notices', active: true },
    { label: 'Contact', href: '#contact' },
  ],
};

/** Keeps the sample dates in place. Use the real date from your server. */
const TODAY = '2026-04-16';

const NOTICES: INotice[] = [
  {
    id: 'n1',
    title: 'Repair of the Station Road bridge',
    kind: 'tender',
    reference: 'PWD/T/2026/041',
    department: 'Bridges Division',
    published: '2026-04-14',
    closes: '2026-05-12',
    href: '#n1',
    note: 'PDF, 1.4 MB',
  },
  {
    id: 'n2',
    title: 'Junior engineer (civil), 24 posts',
    kind: 'recruitment',
    reference: 'PWD/R/2026/007',
    department: 'Establishment Section',
    published: '2026-04-10',
    closes: '2026-05-05',
    href: '#n2',
    note: 'PDF, 380 KB',
  },
  {
    id: 'n3',
    title: 'Road closed for repairs, Gandhi Chowk to Old Town',
    kind: 'public-notice',
    reference: 'PWD/N/2026/112',
    department: 'Roads Division',
    published: '2026-04-09',
    href: '#n3',
    note: 'PDF, 90 KB',
  },
  {
    id: 'n4',
    title: 'Supply of street lights for five towns',
    kind: 'tender',
    reference: 'PWD/T/2026/036',
    department: 'Electrical Division',
    published: '2026-04-02',
    closes: '2026-04-28',
    href: '#n4',
    note: 'PDF, 820 KB',
  },
  {
    id: 'n5',
    title: 'Revised rates for road cutting permission',
    kind: 'circular',
    reference: 'PWD/C/2026/019',
    department: 'Roads Division',
    published: '2026-04-01',
    href: '#n5',
    note: 'PDF, 150 KB',
  },
  {
    id: 'n6',
    title: 'Hearing on land needed for the ring road',
    kind: 'public-notice',
    reference: 'PWD/N/2026/104',
    department: 'Land Section',
    published: '2026-03-27',
    closes: '2026-04-24',
    href: '#n6',
    note: 'PDF, 210 KB',
  },
  {
    id: 'n7',
    title: 'Painting of the district office',
    kind: 'tender',
    reference: 'PWD/T/2026/022',
    department: 'Buildings Division',
    published: '2026-03-05',
    closes: '2026-03-30',
    href: '#n7',
    note: 'PDF, 460 KB',
  },
];

export { HEADER, NOTICES, TODAY };
