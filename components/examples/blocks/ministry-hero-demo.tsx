'use client';

import {
  type IMinistryHeroProps,
  MinistryHero,
} from '@/components/blocks/ministry-hero/ministry-hero';
import { PortalShell } from '@/components/blocks/portal-shell/portal-shell';
import { Button } from '@/components/ui/button';

const HERO: IMinistryHeroProps = {
  title: 'Services and schemes for every citizen',
  description:
    'Apply for services, find schemes and read the latest orders of the ministry in one place.',
  actions: (
    <>
      <Button asChild size='l' variant='outline'>
        <a href='#services'>Find a service</a>
      </Button>
      <Button asChild size='l' variant='outline'>
        <a href='#track'>Track an application</a>
      </Button>
    </>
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
      title: 'Guidelines for renewal of registration certificates',
      href: '#notice-2',
      date: '8 June 2026',
      isNew: true,
    },
    {
      id: 'n3',
      title: 'Portal maintenance on 21 June 2026, 1 AM to 4 AM',
      href: '#notice-3',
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
    {
      id: 'u3',
      text: 'Registration for the national workshop on digital services is now open',
      href: '#update-3',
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

export function MinistryHeroDefault() {
  return (
    <PortalShell mainClassName='mobile:p-0 max-w-none p-0'>
      <MinistryHero {...HERO} />
    </PortalShell>
  );
}

export function MinistryHeroBannerOnly() {
  return (
    <PortalShell mainClassName='mobile:p-0 max-w-none p-0'>
      <MinistryHero title={HERO.title} description={HERO.description} actions={HERO.actions} />
    </PortalShell>
  );
}
