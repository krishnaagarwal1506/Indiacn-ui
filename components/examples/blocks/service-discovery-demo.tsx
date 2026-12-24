'use client';

import {
  Accessibility,
  Baby,
  Bus,
  Cake,
  GraduationCap,
  HeartHandshake,
  HeartPulse,
  Hospital,
  Landmark,
  Map,
  Sprout,
  Stethoscope,
  Syringe,
  Wallet,
  Zap,
} from 'lucide-react';

import { PortalHeader } from '@/components/blocks/portal-shell';
import {
  ServiceCategoryPage,
  ServiceDetailPage,
  ServiceDiscoveryHome,
  type IServiceDocument,
  type IServiceFee,
  type IServiceStep,
} from '@/components/blocks/service-discovery';

import type { IService, IServiceCategory, IServicePromo } from '@/components/blocks/service-search';

const HOME_HREF = '/blocks/service-discovery/homepage';
const CATEGORY_HREF = '/blocks/service-discovery/category';
const DETAIL_HREF = '/blocks/service-discovery/service-detail';

const NAV_LINKS = [
  { label: 'Home', href: HOME_HREF },
  { label: 'Services', href: CATEGORY_HREF, active: true },
  { label: 'Track', href: '#track' },
  { label: 'Help', href: '#help' },
];

const HEADER = <PortalHeader links={NAV_LINKS} />;

/** Links shared by every sample service. */
const LINKS = { href: DETAIL_HREF, applyHref: '#apply' };

const SEARCH = {
  action: '/blocks/service-search/results',
  suggestions: [
    { id: 'birth', label: 'Birth Certificate', detail: 'Municipal Corporation' },
    { id: 'income', label: 'Income Certificate', detail: 'Revenue Dept' },
    { id: 'licence', label: 'Driving Licence', detail: 'Transport Dept' },
    { id: 'pan', label: 'PAN Card', detail: 'Income Tax Dept' },
  ],
};

const CATEGORIES: IServiceCategory[] = [
  { name: 'Health', count: 24, icon: <Hospital />, href: CATEGORY_HREF },
  { name: 'Education', count: 31, icon: <GraduationCap />, href: CATEGORY_HREF },
  { name: 'Agriculture', count: 18, icon: <Sprout />, href: CATEGORY_HREF },
  { name: 'Land Records', count: 12, icon: <Map />, href: CATEGORY_HREF },
  { name: 'Transport', count: 15, icon: <Bus />, href: CATEGORY_HREF },
  { name: 'Social Welfare', count: 27, icon: <HeartHandshake />, href: CATEGORY_HREF },
  { name: 'Utilities', count: 9, icon: <Zap />, href: CATEGORY_HREF },
  { name: 'Finance', count: 21, icon: <Landmark />, href: CATEGORY_HREF },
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

const RECOMMENDED = {
  title: 'Recommended for Ramesh Kumar',
  description: 'Based on your profile, location and category',
  services: [
    {
      ...LINKS,
      id: 'kisan',
      name: 'PM Kisan Samman Nidhi',
      department: 'Agriculture Department',
      fee: 0,
      time: '30 days',
      benefit: '₹6,000 a year',
    },
    {
      ...LINKS,
      id: 'pmjay',
      name: 'Ayushman Bharat (PM-JAY)',
      department: 'Health & Family Welfare',
      fee: 0,
      time: '7 days',
      benefit: '₹5 lakh cover',
    },
    {
      ...LINKS,
      id: 'nps',
      name: 'National Pension Scheme',
      department: 'Finance Ministry',
      fee: 0,
      time: '7 days',
      benefit: 'Tax benefit',
    },
  ],
};

const FAMILY_WELFARE = 'Health & Family Welfare';

const HEALTH_SERVICES: IService[] = [
  {
    ...LINKS,
    id: 'health-card',
    name: 'Ayushman Bharat Health Card',
    department: FAMILY_WELFARE,
    kind: 'Insurance',
    fee: 0,
    time: '7 days',
    days: 7,
    icon: <HeartPulse />,
  },
  {
    ...LINKS,
    id: 'empanelment',
    name: 'Hospital Empanelment',
    department: 'National Health Authority',
    kind: 'Hospitals',
    fee: 0,
    time: '30 days',
    days: 30,
    icon: <Hospital />,
  },
  {
    ...LINKS,
    id: 'birth',
    name: 'Birth Certificate',
    department: 'Municipal Corporation',
    kind: 'Certificates',
    state: 'Maharashtra',
    fee: 0,
    time: '20 mins',
    days: 0,
    icon: <Cake />,
  },
  {
    ...LINKS,
    id: 'udid',
    name: 'Disability Certificate (UDID)',
    department: 'Social Justice Department',
    kind: 'Disability',
    fee: 0,
    time: '15 days',
    days: 15,
    icon: <Accessibility />,
  },
  {
    ...LINKS,
    id: 'claim',
    name: 'Health Insurance Claim',
    department: 'State Health Agency',
    kind: 'Insurance',
    state: 'Maharashtra',
    fee: 0,
    time: '10 days',
    days: 10,
    icon: <Stethoscope />,
  },
  {
    ...LINKS,
    id: 'vaccination',
    name: 'Vaccination Certificate',
    department: FAMILY_WELFARE,
    kind: 'Certificates',
    fee: 0,
    time: 'Instant',
    days: 0,
    icon: <Syringe />,
  },
  {
    ...LINKS,
    id: 'reimbursement',
    name: 'Medical Reimbursement',
    department: 'State Health Agency',
    kind: 'Insurance',
    state: 'Karnataka',
    fee: 50,
    time: '21 days',
    days: 21,
    icon: <Wallet />,
  },
  {
    ...LINKS,
    id: 'janani',
    name: 'Janani Suraksha Yojana',
    department: FAMILY_WELFARE,
    kind: 'Hospitals',
    fee: 0,
    time: 'On delivery',
    icon: <Baby />,
  },
];

const CATEGORY_BREADCRUMB = [
  { label: 'Home', href: HOME_HREF },
  { label: 'Services', href: `${HOME_HREF}#services` },
  { label: 'Health' },
];

const DETAIL_BREADCRUMB = [
  { label: 'Home', href: HOME_HREF },
  { label: 'Certificates', href: CATEGORY_HREF },
  { label: 'Birth Certificate' },
];

const BIRTH_CERTIFICATE: IService = {
  ...LINKS,
  id: 'birth',
  name: 'Birth Certificate',
  department: 'Municipal Corporation · Registration of Births & Deaths',
  fee: 0,
  time: '20 minutes online',
  icon: <Cake />,
};

const ELIGIBILITY = [
  'The child was born within municipal limits.',
  'You apply within 21 days of birth. Late registration is allowed with an affidavit.',
];

const DOCUMENTS: IServiceDocument[] = [
  { name: 'Hospital discharge summary' },
  { name: 'Aadhaar of both parents' },
  { name: 'Proof of address' },
];

const FEES: IServiceFee[] = [
  { label: 'Within 21 days of birth', amount: 0 },
  { label: 'Late fee after 21 days', amount: 20 },
];

const STEPS: IServiceStep[] = [
  {
    title: 'Fill in the application',
    description: 'Apply online with hospital records, or visit your nearest municipal office.',
  },
  {
    title: 'Upload the documents',
    description: 'Add the discharge summary, Aadhaar of both parents and proof of address.',
  },
  { title: 'Get the certificate', description: 'Download it when the application is approved.' },
];

const RELATED: IService[] = [
  {
    ...LINKS,
    id: 'death',
    name: 'Death Certificate',
    department: 'Municipal Corporation',
    fee: 0,
    time: '20 mins',
  },
  {
    ...LINKS,
    id: 'marriage',
    name: 'Marriage Certificate',
    department: 'Registrar of Marriages',
    fee: 100,
    time: '15 days',
  },
  {
    ...LINKS,
    id: 'aadhaar',
    name: 'Aadhaar Enrolment',
    department: 'UIDAI',
    fee: 0,
    time: '90 days',
  },
];

export function ServiceDiscoveryHomepage() {
  return (
    <ServiceDiscoveryHome
      header={HEADER}
      description='Search 3,000+ services, schemes and certificates'
      search={SEARCH}
      categories={CATEGORIES}
      featured={FEATURED}
      popular={POPULAR}
      recommended={RECOMMENDED}
      help={QUIZ}
    />
  );
}

export function ServiceDiscoveryCategory() {
  return (
    <ServiceCategoryPage
      header={HEADER}
      breadcrumb={CATEGORY_BREADCRUMB}
      title='Health services'
      description='Hospitals, certificates, insurance and disability services'
      icon={<Hospital />}
      services={HEALTH_SERVICES}
      pageSize={6}
    />
  );
}

export function ServiceDiscoveryDetail() {
  return (
    <ServiceDetailPage
      header={HEADER}
      breadcrumb={DETAIL_BREADCRUMB}
      service={BIRTH_CERTIFICATE}
      isVerified
      about="A Birth Certificate is the official record of a child's birth, issued by the local municipal body. It is required for school admission, passport, Aadhaar enrolment and accessing welfare schemes."
      eligibility={ELIGIBILITY}
      documents={DOCUMENTS}
      fees={FEES}
      timeNote='Up to 7 working days if you apply offline.'
      steps={STEPS}
      related={RELATED}
    />
  );
}
