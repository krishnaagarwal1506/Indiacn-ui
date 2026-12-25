'use client';

import { useState } from 'react';

import { DashboardShell } from '@/components/blocks/portal-shell/dashboard-shell';
import { PageHeading } from '@/components/blocks/portal-shell/page-heading';
import { SignOutButton } from '@/components/blocks/portal-shell/sign-out-button';
import { HEADER, MONTHS, NAV, STATES, USER } from '@/components/blocks/scheme-dashboard/data';
import { EnrolmentChart } from '@/components/blocks/scheme-dashboard/enrolment-chart';
import { SchemeStats } from '@/components/blocks/scheme-dashboard/scheme-stats';
import { StateMap } from '@/components/blocks/scheme-dashboard/state-map';
import { StateTable } from '@/components/blocks/scheme-dashboard/state-table';

import type { TIndiaStateCode } from '@/lib/india-map-data';

/** How a national scheme is doing in each state. Replace the sample data with your own. */
export default function Page() {
  const [selected, setSelected] = useState<TIndiaStateCode | null>(null);

  return (
    <DashboardShell header={HEADER} nav={NAV} user={USER} navFooter={<SignOutButton />}>
      <PageHeading
        title='Scheme overview'
        description='Sample figures for 2025-26. Updated 31 March 2026.'
      />
      <SchemeStats states={STATES} />
      <div className='grid gap-4 xl:grid-cols-2'>
        <StateMap states={STATES} selected={selected} onSelect={setSelected} />
        <EnrolmentChart months={MONTHS} />
      </div>
      <StateTable states={STATES} selected={selected} />
    </DashboardShell>
  );
}
