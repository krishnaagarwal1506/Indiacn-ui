'use client';

import {
  Building2,
  Bus,
  FileText,
  GraduationCap,
  HeartHandshake,
  Hospital,
  Landmark,
  LaptopMinimal,
  Map,
  ReceiptText,
  Sprout,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';

import { PortalHeader } from '@/components/blocks/portal-shell';
import {
  ServiceSearchHome,
  ServiceSearchResults,
  type IService,
  type IServiceCategory,
  type IServicePromo,
} from '@/components/blocks/service-search';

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

const REVENUE = 'Revenue Department';
const WELFARE = 'Social Welfare Department';
const TAX = 'Income Tax Department';

const INCOME_SERVICES: IService[] = [
  {
    ...LINKS,
    id: 'income',
    name: 'Income Certificate',
    department: REVENUE,
    kind: 'Certificates',
    state: 'Maharashtra',
    fee: 0,
    time: '20 mins',
    days: 0,
    icon: <ReceiptText />,
  },
  {
    ...LINKS,
    id: 'itr',
    name: 'Income Tax Return (ITR) Filing',
    department: TAX,
    kind: 'Services',
    fee: 0,
    time: '30 mins',
    days: 0,
    icon: <LaptopMinimal />,
  },
  {
    ...LINKS,
    id: 'lig',
    name: 'Low Income Group (LIG) Certificate',
    department: WELFARE,
    kind: 'Certificates',
    state: 'Maharashtra',
    fee: 0,
    time: '7 days',
    days: 7,
    icon: <Building2 />,
  },
  {
    ...LINKS,
    id: 'asset',
    name: 'Income & Asset Certificate',
    department: REVENUE,
    kind: 'Certificates',
    state: 'Maharashtra',
    fee: 50,
    time: '15 days',
    days: 15,
    icon: <Wallet />,
  },
  {
    ...LINKS,
    id: 'ews',
    name: 'EWS Certificate',
    department: REVENUE,
    kind: 'Certificates',
    state: 'Karnataka',
    fee: 0,
    time: '10 days',
    days: 10,
    icon: <Users />,
  },
  {
    ...LINKS,
    id: 'kisan',
    name: 'Farmer Income Support',
    department: WELFARE,
    kind: 'Schemes',
    fee: 0,
    time: '30 days',
    days: 30,
    icon: <Sprout />,
  },
  {
    ...LINKS,
    id: 'refund',
    name: 'Income Tax Refund Status',
    department: TAX,
    kind: 'Services',
    fee: 0,
    time: 'Instant',
    days: 0,
    icon: <LaptopMinimal />,
  },
];

const DID_YOU_MEAN = [
  { label: 'Income Certificate', href: DETAIL_HREF },
  { label: 'Income & Asset Certificate', href: `${DETAIL_HREF}?service=income-asset` },
];

export function ServiceSearchBrowse() {
  return (
    <ServiceSearchHome
      header={HEADER}
      description='Search 3,000+ services, schemes and certificates'
      search={SEARCH}
      categories={CATEGORIES}
      featured={FEATURED}
      popular={POPULAR}
      help={QUIZ}
    />
  );
}

export function ServiceSearchSuggestions() {
  return (
    <ServiceSearchHome
      header={HEADER}
      description='Search 3,000+ services, schemes and certificates'
      search={{ ...SEARCH, defaultQuery: 'income', defaultOpen: true }}
      categories={CATEGORIES}
      featured={FEATURED}
      popular={POPULAR}
      help={QUIZ}
    />
  );
}

export function ServiceSearchResultsDemo() {
  return (
    <ServiceSearchResults
      header={HEADER}
      query='income'
      search={SEARCH}
      services={INCOME_SERVICES}
      pageSize={5}
      browseHref={CATEGORY_HREF}
    />
  );
}

export function ServiceSearchEmpty() {
  return (
    <ServiceSearchResults
      header={HEADER}
      query='xyz123'
      search={SEARCH}
      services={[]}
      didYouMean={DID_YOU_MEAN}
      popular={POPULAR}
      browseHref={CATEGORY_HREF}
    />
  );
}
