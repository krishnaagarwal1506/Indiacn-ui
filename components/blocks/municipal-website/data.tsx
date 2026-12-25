import { Baby, Building2, Droplets, HandCoins, HardHat, House, Store, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';

import type { IMinistryHeroProps } from '@/components/blocks/ministry-hero/ministry-hero';
import type { IMinistryFooterProps } from '@/components/blocks/ministry-homepage/ministry-footer';
import type { IMinistryQuickLink } from '@/components/blocks/ministry-homepage/types';
import type { IMinistryServicesProps } from '@/components/blocks/ministry-services/ministry-services';
import type { IHelpline, IWard } from '@/components/blocks/municipal-website/types';
import type { IPortalHeaderProps } from '@/components/blocks/portal-shell/portal-header';

/* Sample content for a city that does not exist. The national helpline numbers are real. */

const HEADER: IPortalHeaderProps = {
  title: 'Nagarpur Municipal Corporation',
  subtitle: 'Sample city website',
  homeHref: '#home',
  links: [
    { label: 'Home', href: '#home', active: true },
    { label: 'Services', href: '#services' },
    { label: 'Departments', href: '#departments' },
    { label: 'Notices', href: '#notices' },
    { label: 'Contact', href: '#contact' },
  ],
};

const HERO: IMinistryHeroProps = {
  title: 'City services, without the queue',
  description: 'Pay property tax, report a problem in your street or apply for a certificate.',
  actions: (
    <>
      <Button asChild size='l' variant='outline'>
        <a href='#pay-tax'>Pay property tax</a>
      </Button>
      <Button asChild size='l' variant='outline'>
        <a href='#report'>Report a problem</a>
      </Button>
    </>
  ),
  noticesHref: '#notices',
  notices: [
    {
      id: 'n1',
      title: 'No water in Wards 4 and 5 on 18 April, 10 am to 4 pm',
      href: '#notice-water',
      date: '16 April 2026',
      isNew: true,
    },
    {
      id: 'n2',
      title: '5% off property tax paid before 30 June 2026',
      href: '#notice-tax',
      date: '1 April 2026',
    },
  ],
  updates: [
    { id: 'u1', text: 'Ward meetings are on the first Saturday of the month', href: '#meetings' },
    { id: 'u2', text: 'Drain cleaning before the monsoon starts on 1 May', href: '#drains' },
  ],
};

const SERVICES: IMinistryServicesProps = {
  title: 'Services',
  allServicesHref: '#all-services',
  groups: [
    {
      id: 'residents',
      title: 'For residents',
      services: [
        {
          title: 'Property tax',
          description: 'See what is due, pay and download the receipt.',
          href: '#pay-tax',
          icon: <House />,
        },
        {
          title: 'Birth and death certificates',
          description: 'Register, correct or download a certificate.',
          href: '#certificates',
          icon: <Baby />,
        },
        {
          title: 'Water connection',
          description: 'Apply for a new connection or pay a bill.',
          href: '#water',
          icon: <Droplets />,
        },
        {
          title: 'Waste collection',
          description: 'Ask for a pick-up of large or garden waste.',
          href: '#waste',
          icon: <Trash2 />,
        },
      ],
    },
    {
      id: 'business',
      title: 'For business',
      services: [
        {
          title: 'Trade licence',
          description: 'Apply for a licence or renew it.',
          href: '#trade-licence',
          icon: <Store />,
        },
        {
          title: 'Building permission',
          description: 'Submit a plan and follow its approval.',
          href: '#building',
          icon: <Building2 />,
        },
        {
          title: 'Street vendor licence',
          description: 'Apply for a place in a vending zone.',
          href: '#vendor',
          icon: <HandCoins />,
        },
        {
          title: 'Road cutting permission',
          description: 'Ask before you dig up a public road.',
          href: '#road-cutting',
          icon: <HardHat />,
        },
      ],
    },
  ],
};

const WARDS: IWard[] = [
  {
    id: 'w4',
    name: 'Ward 4, Station Road',
    areas: ['Station Road', 'Gandhi Chowk', 'Railway Colony'],
    office: 'Near the railway station, open 10 am to 5 pm',
    phone: '0000 200 104',
    councillor: "Councillor's name",
    water: '6 am to 8 am, daily',
    collection: 'Monday, Wednesday and Friday',
  },
  {
    id: 'w5',
    name: 'Ward 5, Lake View',
    areas: ['Lake View', 'Shanti Nagar'],
    office: 'Community hall, Lake View, open 10 am to 5 pm',
    phone: '0000 200 105',
    councillor: "Councillor's name",
    water: '5 pm to 7 pm, daily',
    collection: 'Tuesday, Thursday and Saturday',
  },
  {
    id: 'w12',
    name: 'Ward 12, Market Yard',
    areas: ['Market Yard', 'Old Town'],
    office: 'First floor, Market Yard, open 10 am to 5 pm',
    phone: '0000 200 112',
    councillor: "Councillor's name",
    water: '6 am to 7:30 am, every second day',
    collection: 'Daily',
  },
];

const HELPLINES: IHelpline[] = [
  { label: 'Emergency', number: '112', note: 'Police, fire and medical, day and night' },
  { label: 'Child helpline', number: '1098', note: 'Day and night' },
  { label: 'City control room', number: '0000 200 100', note: 'Day and night' },
  { label: 'Water supply', number: '0000 200 150', note: '6 am to 10 pm' },
];

const QUICK_LINKS: IMinistryQuickLink[] = [
  {
    title: 'Budget and accounts',
    description: 'Read how the city raises and spends its money.',
    href: '#budget',
    linkLabel: 'View the budget',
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
  name: 'Nagarpur Municipal Corporation',
  tagline: 'Sample city website',
  columns: [
    {
      title: 'The corporation',
      links: [
        { label: 'Mayor and council', href: '#council' },
        { label: 'Departments', href: '#departments' },
        { label: 'Council meetings', href: '#meetings' },
      ],
    },
    {
      title: 'Services',
      links: [
        { label: 'All services', href: '#all-services' },
        { label: 'Track an application', href: '#track' },
        { label: 'Report a problem', href: '#report' },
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
  address: 'Municipal building, Nagarpur 000001',
  lastUpdated: '16 April 2026',
  copyright: '© 2026 Nagarpur Municipal Corporation',
  policies: [
    { label: 'Terms and conditions', href: '#terms' },
    { label: 'Privacy policy', href: '#privacy' },
  ],
};

export { FOOTER, HEADER, HELPLINES, HERO, QUICK_LINKS, SERVICES, WARDS };
