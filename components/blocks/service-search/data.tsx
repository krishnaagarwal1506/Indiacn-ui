import {
  Bus,
  FileText,
  GraduationCap,
  HeartHandshake,
  Hospital,
  Landmark,
  Map,
  Sprout,
  Zap,
} from 'lucide-react';

import { PortalHeader } from '@/components/blocks/portal-shell/portal-header';
import { type IServicePromo } from '@/components/blocks/service-search/service-search-home';
import { type IService, type IServiceCategory } from '@/components/blocks/service-search/types';

const RESULTS_HREF = '/blocks/service-search/results';

const DETAIL_HREF = '/blocks/service-discovery/service-detail';

const CATEGORY_HREF = '/blocks/service-discovery/category';

const NAV_LINKS = [
  { label: 'Home', href: '/blocks/service-search/browse' },
  { label: 'Services', href: CATEGORY_HREF, active: true },
  { label: 'Track', href: '#track' },
  { label: 'Help', href: '#help' },
];

const HEADER = <PortalHeader links={NAV_LINKS} />;

/** Links shared by every sample service. */
const LINKS = { href: DETAIL_HREF, applyHref: '#apply' };

const CATEGORIES: IServiceCategory[] = [
  { name: 'Health', count: 24, icon: <Hospital />, href: CATEGORY_HREF },
  { name: 'Agriculture', count: 18, icon: <Sprout />, href: CATEGORY_HREF },
  { name: 'Education', count: 31, icon: <GraduationCap />, href: CATEGORY_HREF },
  { name: 'Land Records', count: 12, icon: <Map />, href: CATEGORY_HREF },
  { name: 'Transport', count: 15, icon: <Bus />, href: CATEGORY_HREF },
  { name: 'Social Welfare', count: 27, icon: <HeartHandshake />, href: CATEGORY_HREF },
  { name: 'Utilities', count: 9, icon: <Zap />, href: CATEGORY_HREF },
  { name: 'Finance', count: 21, icon: <Landmark />, href: CATEGORY_HREF },
];

const POPULAR: IService[] = [
  {
    ...LINKS,
    id: 'income',
    name: 'Income Certificate',
    department: 'Revenue Department',
    fee: 0,
    time: '20 mins',
  },
  {
    ...LINKS,
    id: 'caste',
    name: 'Caste Certificate',
    department: 'Social Welfare Dept',
    fee: 0,
    time: '15 mins',
  },
  {
    ...LINKS,
    id: 'licence',
    name: 'Driving Licence',
    department: 'Transport Department',
    fee: 200,
    time: '30 days',
  },
  {
    ...LINKS,
    id: 'pan',
    name: 'PAN Card',
    department: 'Income Tax Dept',
    fee: 107,
    time: '15 days',
  },
];

const FEATURED: IServicePromo = {
  eyebrow: 'Featured scheme',
  title: 'PM Awas Yojana (Urban)',
  description: 'Subsidised housing loans for eligible families. Interest subsidy up to ₹2.67 lakh.',
  actionLabel: 'Check eligibility',
  href: '#eligibility',
};

const QUIZ: IServicePromo = {
  title: "Not sure what you're eligible for?",
  description: "Take a 2-minute quiz and we'll find the schemes you qualify for.",
  actionLabel: 'Find my schemes',
  href: '#quiz',
};

const SEARCH = {
  action: RESULTS_HREF,
  icon: <FileText />,
  suggestions: [
    { id: 'income', label: 'Income Certificate', detail: 'Revenue Dept' },
    { id: 'itr', label: 'Income Tax Return (ITR)', detail: 'Income Tax Dept' },
    { id: 'lig', label: 'Low Income Group (LIG) Certificate', detail: 'Social Welfare' },
    { id: 'asset', label: 'Income & Asset Certificate', detail: 'Revenue Dept' },
    { id: 'caste', label: 'Caste Certificate', detail: 'Social Welfare' },
    { id: 'licence', label: 'Driving Licence', detail: 'Transport Dept' },
  ],
};

export { DETAIL_HREF, CATEGORY_HREF, HEADER, LINKS, CATEGORIES, POPULAR, FEATURED, QUIZ, SEARCH };
