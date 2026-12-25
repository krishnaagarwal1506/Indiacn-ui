import { Button } from '@/components/ui/button';

import type { IMinistryHeroProps } from '@/components/blocks/ministry-hero/ministry-hero';
import type { IMinistryFooterProps } from '@/components/blocks/ministry-homepage/ministry-footer';
import type { IPortalHeaderProps } from '@/components/blocks/portal-shell/portal-header';
import type {
  ISchemeDate,
  ISchemeDownload,
  ISchemeQuestion,
  ISchemeStep,
} from '@/components/blocks/scheme-website/types';

/* Sample content for a scheme that does not exist. */

const HEADER: IPortalHeaderProps = {
  title: 'Vidya Scholarship',
  subtitle: 'Sample scheme website',
  homeHref: '#home',
  links: [
    { label: 'Home', href: '#home', active: true },
    { label: 'Check eligibility', href: '#eligibility' },
    { label: 'Track application', href: '#track' },
    { label: 'Help', href: '#help' },
  ],
  actions: (
    <Button asChild size='s' className='mobile:hidden'>
      <a href='#sign-in'>Sign in</a>
    </Button>
  ),
};

const HERO: IMinistryHeroProps = {
  title: 'Up to ₹20,000 a year for college students',
  description:
    'The Vidya Scholarship helps students from low-income families stay in college. Applications for 2026-27 are open.',
  actions: (
    <>
      <Button asChild size='l' variant='outline'>
        <a href='#apply'>Apply now</a>
      </Button>
      <Button asChild size='l' variant='outline'>
        <a href='#eligibility'>Check if you can apply</a>
      </Button>
    </>
  ),
  notices: [
    {
      id: 'n1',
      title: 'Apply by 31 August 2026',
      href: '#dates',
      date: '1 June 2026',
      isNew: true,
    },
    {
      id: 'n2',
      title: 'We never ask for a fee or an OTP by phone',
      href: '#safety',
      date: '1 June 2026',
    },
  ],
};

const BENEFITS = [
  '₹20,000 a year, for up to three years',
  'Paid straight into your bank account',
  'An extra ₹5,000 a year for students with disabilities',
];

const ELIGIBILITY = [
  'You study full time at a recognised college',
  'You scored 60% or more in Class 12',
  'Your family earns less than ₹2.5 lakh a year',
];

const DOCUMENTS = [
  'Class 12 marksheet',
  'Income certificate from this financial year',
  'College admission letter',
  'Bank account in your own name',
];

const STEPS: ISchemeStep[] = [
  { title: 'Check', description: 'Answer five questions to see if you can apply.' },
  { title: 'Apply', description: 'Fill in the form and upload your documents.' },
  { title: 'College check', description: 'Your college confirms that you study there.' },
  { title: 'Payment', description: 'The money reaches your account in two parts.' },
];

const DATES: ISchemeDate[] = [
  { label: 'Applications open', date: '1 June 2026', dateTime: '2026-06-01' },
  { label: 'Last date to apply', date: '31 August 2026', dateTime: '2026-08-31' },
  { label: 'College checks end', date: '30 September 2026', dateTime: '2026-09-30' },
  { label: 'First payment', date: '15 November 2026', dateTime: '2026-11-15' },
];

const DOWNLOADS: ISchemeDownload[] = [
  { title: 'Scheme guidelines', href: '#guidelines', note: 'PDF, 640 KB' },
  { title: 'Income certificate format', href: '#income-format', note: 'PDF, 120 KB' },
  { title: 'List of recognised colleges', href: '#colleges', note: 'PDF, 2.1 MB' },
];

const QUESTIONS: ISchemeQuestion[] = [
  {
    question: 'Can I apply if I already get another scholarship?',
    answer:
      'No. If you already get a government scholarship for the same course, you can keep it or change to this one.',
  },
  {
    question: 'Do I have to apply again every year?',
    answer: 'Yes, but it is short. You only upload your latest marksheet.',
  },
  {
    question: 'What if my income certificate is not ready?',
    answer: 'Save your application as a draft and add the certificate before the last date.',
  },
];

const FOOTER: IMinistryFooterProps = {
  name: 'Vidya Scholarship',
  tagline: 'Sample scheme website',
  columns: [
    {
      title: 'Apply',
      links: [
        { label: 'Check eligibility', href: '#eligibility' },
        { label: 'Apply now', href: '#apply' },
        { label: 'Track application', href: '#track' },
      ],
    },
    {
      title: 'Help',
      links: [
        { label: 'Contact us', href: '#contact' },
        { label: 'File a grievance', href: '#grievance' },
        { label: 'Accessibility statement', href: '#accessibility' },
      ],
    },
  ],
  address: 'Scholarship Division, New Delhi 110001',
  lastUpdated: '1 June 2026',
  copyright: '© 2026 Vidya Scholarship',
  policies: [
    { label: 'Terms and conditions', href: '#terms' },
    { label: 'Privacy policy', href: '#privacy' },
  ],
};

export {
  BENEFITS,
  DATES,
  DOCUMENTS,
  DOWNLOADS,
  ELIGIBILITY,
  FOOTER,
  HEADER,
  HERO,
  QUESTIONS,
  STEPS,
};
