'use client';

import {
  Accessibility,
  Baby,
  Cake,
  HeartPulse,
  Hospital,
  Stethoscope,
  Syringe,
  Wallet,
} from 'lucide-react';

import {
  HOME_HREF,
  CATEGORY_HREF,
  HEADER,
  LINKS,
} from '@/components/blocks/service-discovery/data';
import { ServiceCategoryPage } from '@/components/blocks/service-discovery/service-category-page';
import {
  type IServiceDocument,
  type IServiceFee,
  type IServiceStep,
  ServiceDetailPage,
} from '@/components/blocks/service-discovery/service-detail-page';
import { type IService } from '@/components/blocks/service-search/types';

export { default as ServiceDiscoveryHomepage } from '@/components/blocks/service-discovery/page';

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
