import {
  FileText,
  Landmark,
  type LucideIcon,
  Map,
  MessageSquareWarning,
  Mountain,
  Trees,
  Vote,
  Waves,
} from 'lucide-react';

import { Button } from '@/components/ui/button';

import type {
  IDistrictFact,
  IDistrictOffice,
  IPlace,
} from '@/components/blocks/district-website/types';
import type { IMinistryHeroProps } from '@/components/blocks/ministry-hero/ministry-hero';
import type { IMinistryFooterProps } from '@/components/blocks/ministry-homepage/ministry-footer';
import type { IMinistryServicesProps } from '@/components/blocks/ministry-services/ministry-services';
import type { IPortalHeaderProps } from '@/components/blocks/portal-shell/portal-header';

/* Sample content for a district that does not exist. */

const HEADER: IPortalHeaderProps = {
  title: 'Suryapura District',
  subtitle: 'Sample district website',
  homeHref: '#home',
  links: [
    { label: 'Home', href: '#home', active: true },
    { label: 'Services', href: '#services' },
    { label: 'Offices', href: '#offices' },
    { label: 'Tourism', href: '#tourism' },
    { label: 'Notices', href: '#notices' },
  ],
};

const HERO: IMinistryHeroProps = {
  title: 'Welcome to Suryapura district',
  description: 'Services, offices and notices of the district administration.',
  actions: (
    <Button asChild size='l' variant='outline'>
      <a href='#services'>Find a service</a>
    </Button>
  ),
  noticesHref: '#notices',
  notices: [
    {
      id: 'n1',
      title: 'Public hearing on the ring road on 24 April 2026',
      href: '#notice-hearing',
      date: '14 April 2026',
      isNew: true,
    },
    {
      id: 'n2',
      title: 'Draft voter list open for corrections until 30 April 2026',
      href: '#notice-voter-list',
      date: '8 April 2026',
    },
  ],
};

const FACTS: IDistrictFact[] = [
  { label: 'Area', value: '0,000 sq km' },
  { label: 'Population', value: '00 lakh' },
  { label: 'Talukas', value: '8' },
  { label: 'Villages', value: '000' },
];

const SERVICES: IMinistryServicesProps = {
  title: 'Services',
  allServicesHref: '#all-services',
  groups: [
    {
      id: 'all',
      title: 'Services',
      services: [
        {
          title: 'Certificates',
          description: 'Income, caste and domicile certificates.',
          href: '#certificates',
          icon: <FileText />,
        },
        {
          title: 'Land records',
          description: 'See and download the record of a plot.',
          href: '#land-records',
          icon: <Map />,
        },
        {
          title: 'Voter services',
          description: 'Register to vote or correct your details.',
          href: '#voter',
          icon: <Vote />,
        },
        {
          title: 'File a grievance',
          description: 'Report a problem and follow the reply.',
          href: '#grievance',
          icon: <MessageSquareWarning />,
        },
      ],
    },
  ],
};

const OFFICES: IDistrictOffice[] = [
  {
    id: 'collector',
    name: "Collector's office",
    officer: 'District collector',
    address: 'Civil Lines, Suryapura',
    phone: '0000 300 101',
  },
  {
    id: 'police',
    name: 'District police office',
    officer: 'Superintendent of police',
    address: 'Police Lines, Suryapura',
    phone: '0000 300 110',
  },
  {
    id: 'hospital',
    name: 'District hospital',
    officer: 'Civil surgeon',
    address: 'Hospital Road, Suryapura',
    phone: '0000 300 120',
  },
  {
    id: 'education',
    name: 'Education office',
    officer: 'District education officer',
    address: 'Civil Lines, Suryapura',
    phone: '0000 300 130',
  },
  {
    id: 'taluka',
    name: 'Rampur taluka office',
    officer: 'Tahsildar',
    address: 'Main Road, Rampur',
    phone: '0000 300 201',
  },
];

/** Stands in for a photo. Replace it with a Next.js `Image`. */
function placeholder(Icon: LucideIcon, alt: string) {
  return (
    <div
      role='img'
      aria-label={alt}
      className='from-primary-100 to-primary-50 text-primary-800 flex aspect-video items-center justify-center bg-linear-to-br'
    >
      <Icon aria-hidden className='size-12' />
    </div>
  );
}

const PLACES: IPlace[] = [
  {
    title: 'Suryapura fort',
    description: 'A hill fort with a view over the town.',
    distance: '3 km from the town',
    href: '#fort',
    image: placeholder(Mountain, 'Placeholder for a photo of the fort'),
  },
  {
    title: 'Devgiri falls',
    description: 'A waterfall with a marked path. Best from July to October.',
    distance: '24 km from the town',
    href: '#falls',
    image: placeholder(Waves, 'Placeholder for a photo of the waterfall'),
  },
  {
    title: 'Sal forest reserve',
    description: 'Guided walks in the morning. Book a day before.',
    distance: '41 km from the town',
    href: '#forest',
    image: placeholder(Trees, 'Placeholder for a photo of the forest'),
  },
];

const FOOTER: IMinistryFooterProps = {
  name: 'Suryapura District Administration',
  tagline: 'Sample district website',
  columns: [
    {
      title: 'The district',
      links: [
        { label: 'About the district', href: '#about' },
        { label: "Who's who", href: '#people' },
        { label: 'Offices', href: '#offices' },
      ],
    },
    {
      title: 'Documents',
      links: [
        { label: 'Notices', href: '#notices' },
        { label: 'Tenders', href: '#tenders' },
        { label: 'Right to Information', href: '#rti' },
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
  address: "Collector's office, Civil Lines, Suryapura 000002",
  lastUpdated: '14 April 2026',
  copyright: '© 2026 Suryapura District Administration',
  policies: [
    { label: 'Terms and conditions', href: '#terms' },
    { label: 'Privacy policy', href: '#privacy' },
  ],
};

/** Icon for the header. Replace it with the emblem your office may use. */
const LOGO = <Landmark aria-hidden className='text-primary size-9' />;

export { FACTS, FOOTER, HEADER, HERO, LOGO, OFFICES, PLACES, SERVICES };
