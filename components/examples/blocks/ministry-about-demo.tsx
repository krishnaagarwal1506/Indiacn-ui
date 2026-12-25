'use client';

import { Landmark } from 'lucide-react';

import { MinistryAbout } from '@/components/blocks/ministry-about/ministry-about';
import { PortalShell } from '@/components/blocks/portal-shell/portal-shell';
import { PageTitle } from '@/components/blocks/portal-shell/titles';
import { Body1 } from '@/components/ui/typography';

import type { IMinister } from '@/components/blocks/ministry-about/types';

const MINISTERS: IMinister[] = [
  { name: "Prime Minister's name", role: 'Prime Minister', href: '#prime-minister' },
  { name: "Minister's name", role: 'Cabinet Minister', href: '#minister' },
  { name: "Minister's name", role: 'Minister of State', href: '#minister-of-state-1' },
  {
    name: "Minister's name",
    role: 'Minister of State (Independent Charge)',
    href: '#minister-of-state-2',
  },
];

export function MinistryAboutDefault() {
  return (
    <PortalShell mainClassName='mobile:p-0 max-w-none p-0'>
      <PageTitle className='sr-only'>About us</PageTitle>
      <MinistryAbout
        title='About the ministry'
        aboutHref='#about'
        ministers={MINISTERS}
        image={
          <div
            role='img'
            aria-label='Placeholder for a photo of the ministry building'
            className='from-primary-100 to-primary-50 text-primary-800 flex aspect-3/2 items-center justify-center rounded-lg bg-linear-to-br'
          >
            <Landmark aria-hidden className='size-24' />
          </div>
        }
      >
        <Body1>
          The ministry makes policy and runs national programmes in its area of work. It works with
          state governments, public bodies and citizens.
        </Body1>
        <Body1>
          Our aim is to give every citizen simple, fair and quick access to public services.
        </Body1>
      </MinistryAbout>
    </PortalShell>
  );
}
