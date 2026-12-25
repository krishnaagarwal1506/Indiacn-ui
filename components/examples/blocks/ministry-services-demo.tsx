'use client';

import {
  BadgeCheck,
  Building2,
  FileSearch,
  FileText,
  GraduationCap,
  HandCoins,
  Landmark,
  MessageSquareWarning,
} from 'lucide-react';

import {
  type IMinistryServiceGroup,
  MinistryServices,
} from '@/components/blocks/ministry-services/ministry-services';
import { PortalShell } from '@/components/blocks/portal-shell/portal-shell';
import { PageTitle } from '@/components/blocks/portal-shell/titles';

const GROUPS: IMinistryServiceGroup[] = [
  {
    id: 'citizens',
    title: 'For citizens',
    services: [
      {
        title: 'Income certificate',
        description: 'Apply for a new certificate or renew an old one.',
        href: '#income-certificate',
        icon: <FileText />,
      },
      {
        title: 'Scholarships',
        description: 'Find a scholarship and check if you are eligible.',
        href: '#scholarships',
        icon: <GraduationCap />,
      },
      {
        title: 'Pension',
        description: 'Apply, update your details or check a payment.',
        href: '#pension',
        icon: <HandCoins />,
      },
      {
        title: 'File a grievance',
        description: 'Report a problem and follow the reply.',
        href: '#grievance',
        icon: <MessageSquareWarning />,
      },
    ],
  },
  {
    id: 'business',
    title: 'For businesses',
    services: [
      {
        title: 'Registration',
        description: 'Register a new business or change its details.',
        href: '#registration',
        icon: <Building2 />,
      },
      {
        title: 'Licences',
        description: 'Apply for a licence or renew it.',
        href: '#licences',
        icon: <BadgeCheck />,
      },
      {
        title: 'Tenders',
        description: 'See open tenders and their documents.',
        href: '#tenders',
        icon: <FileSearch />,
      },
    ],
  },
  {
    id: 'departments',
    title: 'For departments',
    services: [
      {
        title: 'Scheme funds',
        description: 'Request funds and send utilisation certificates.',
        href: '#scheme-funds',
        icon: <Landmark />,
      },
    ],
  },
];

export function MinistryServicesDefault() {
  return (
    <PortalShell mainClassName='mobile:p-0 max-w-none p-0'>
      <PageTitle className='sr-only'>Services</PageTitle>
      <MinistryServices
        groups={GROUPS}
        description='Choose who you are to see the services for you.'
        allServicesHref='#services'
      />
    </PortalShell>
  );
}

export function MinistryServicesSingle() {
  return (
    <PortalShell mainClassName='mobile:p-0 max-w-none p-0'>
      <PageTitle className='sr-only'>Services</PageTitle>
      <MinistryServices groups={GROUPS.slice(0, 1)} />
    </PortalShell>
  );
}
