import { FileText, GraduationCap, HandCoins, Landmark, MessageSquareWarning } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Body1 } from '@/components/ui/typography';

import type { IMinistryAboutProps } from '@/components/blocks/ministry-about/ministry-about';
import type { IMinistryHeroProps } from '@/components/blocks/ministry-hero/ministry-hero';
import type { IMinistryFooterProps } from '@/components/blocks/ministry-homepage/ministry-footer';
import type { IMinistryQuickLink } from '@/components/blocks/ministry-homepage/types';
import type { IMinistryMediaProps } from '@/components/blocks/ministry-media/ministry-media';
import type { IMinistryServicesProps } from '@/components/blocks/ministry-services/ministry-services';
import type { IPortalHeaderProps } from '@/components/blocks/portal-shell/portal-header';

const HEADER: IPortalHeaderProps = {
  title: 'Ministry of Public Services',
  subtitle: 'Government of India',
  homeHref: '#home',
  links: [
    { label: 'Home', href: '#home', active: true },
    { label: 'About us', href: '#about' },
    { label: 'Services', href: '#services' },
    { label: 'Media', href: '#media' },
    { label: 'Contact', href: '#contact' },
  ],
};

const HERO: IMinistryHeroProps = {
  title: 'Services and schemes for every citizen',
  description:
    'Apply for services, find schemes and read the latest orders of the ministry in one place.',
  actions: (
    <Button asChild size='l' variant='outline'>
      <a href='#services'>Find a service</a>
    </Button>
  ),
  noticesHref: '#notices',
  notices: [
    {
      id: 'n1',
      title: 'Last date for scholarship applications extended to 30 June 2026',
      href: '#notice-1',
      date: '12 June 2026',
      isNew: true,
    },
    {
      id: 'n2',
      title: 'Portal maintenance on 21 June 2026, 1 AM to 4 AM',
      href: '#notice-2',
      date: '2 June 2026',
    },
  ],
  updates: [
    {
      id: 'u1',
      text: 'Comments on the draft rules are open until 15 July 2026',
      href: '#update-1',
    },
    {
      id: 'u2',
      text: 'New helpline hours: Monday to Saturday, 9 AM to 6 PM',
      href: '#update-2',
    },
  ],
  figures: [
    { value: '00 lakh', label: 'Applications processed' },
    { value: '000', label: 'Services online' },
    { value: '00', label: 'States and union territories' },
    { value: '0,000', label: 'Service centres' },
  ],
  figuresNote: 'Sample figures. Show the source and the date of your own data here.',
};

const ABOUT: IMinistryAboutProps = {
  title: 'About the ministry',
  aboutHref: '#about',
  children: (
    <Body1>
      The ministry makes policy and runs national programmes in its area of work. It works with
      state governments, public bodies and citizens.
    </Body1>
  ),
  image: (
    <div
      role='img'
      aria-label='Placeholder for a photo of the ministry building'
      className='from-primary-100 to-primary-50 text-primary-800 flex aspect-3/2 items-center justify-center rounded-lg bg-linear-to-br'
    >
      <Landmark aria-hidden className='size-24' />
    </div>
  ),
  ministers: [
    { name: "Prime Minister's name", role: 'Prime Minister', href: '#prime-minister' },
    { name: "Minister's name", role: 'Cabinet Minister', href: '#minister' },
    { name: "Minister's name", role: 'Minister of State', href: '#minister-of-state' },
  ],
};

const SERVICES: IMinistryServicesProps = {
  allServicesHref: '#services',
  groups: [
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
  ],
};

const MEDIA: IMinistryMediaProps = {
  allReleasesHref: '#releases',
  galleryHref: '#gallery',
  releases: [
    {
      id: 'r1',
      title: 'Ministry opens applications for the national scholarship scheme',
      href: '#release-1',
      date: '10 June 2026',
      note: 'PDF, 240 KB',
    },
    {
      id: 'r2',
      title: 'Draft rules published for public comments',
      href: '#release-2',
      date: '28 May 2026',
      note: 'PDF, 1.1 MB',
    },
  ],
  photos: [
    {
      id: 'p1',
      title: 'National workshop on digital services',
      alt: 'Placeholder for a photo of people seated in a conference hall',
      date: '9 June 2026',
    },
    {
      id: 'p2',
      title: 'New service centre opens',
      alt: 'Placeholder for a photo of the entrance of a service centre',
      date: '2 June 2026',
    },
    {
      id: 'p3',
      title: 'Scholarship award ceremony',
      alt: 'Placeholder for a photo of students on a stage',
      date: '25 May 2026',
    },
  ],
};

const QUICK_LINKS: IMinistryQuickLink[] = [
  {
    title: 'Recruitment',
    description: 'See current job openings and results.',
    href: '#recruitment',
    linkLabel: 'View jobs',
  },
  {
    title: 'Tenders',
    description: 'See open tenders and their documents.',
    href: '#tenders',
    linkLabel: 'View tenders',
  },
  {
    title: 'Right to Information',
    description: 'File an RTI request or read our disclosures.',
    href: '#rti',
    linkLabel: 'Open RTI page',
  },
];

const FOOTER: IMinistryFooterProps = {
  name: 'Ministry of Public Services',
  tagline: 'Government of India',
  social: [
    { platform: 'x', href: '#x' },
    { platform: 'facebook', href: '#facebook' },
    { platform: 'youtube', href: '#youtube' },
  ],
  columns: [
    {
      title: 'About',
      links: [
        { label: 'Organisation', href: '#organisation' },
        { label: 'Acts and rules', href: '#acts' },
        { label: 'Annual reports', href: '#reports' },
      ],
    },
    {
      title: 'Services',
      links: [
        { label: 'All services', href: '#services' },
        { label: 'Track an application', href: '#track' },
        { label: 'File a grievance', href: '#grievance' },
      ],
    },
    {
      title: 'Help',
      links: [
        { label: 'Contact us', href: '#contact' },
        { label: 'Accessibility statement', href: '#accessibility' },
        { label: 'Sitemap', href: '#sitemap' },
      ],
    },
  ],
  address: 'Name of the building, New Delhi 110001',
  lastUpdated: '12 June 2026',
  copyright: '© 2026 Ministry of Public Services. All rights reserved.',
  policies: [
    { label: 'Terms and conditions', href: '#terms' },
    { label: 'Privacy policy', href: '#privacy' },
  ],
};

export { ABOUT, FOOTER, HEADER, HERO, MEDIA, QUICK_LINKS, SERVICES };
