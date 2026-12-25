'use client';

import { ApplicationList } from '@/components/blocks/my-applications/application-list';
import {
  APPLICATIONS,
  handleBulkAction,
  NAV,
  SIGN_OUT,
  USER,
} from '@/components/blocks/my-applications/data';
import { NoApplications } from '@/components/blocks/my-applications/no-applications';
import { DashboardShell } from '@/components/blocks/portal-shell/dashboard-shell';
import { PageTitle } from '@/components/blocks/portal-shell/titles';
import { Body2 } from '@/components/ui/typography';

export { default as MyApplicationsDefault } from '@/components/blocks/my-applications/page';

const POPULAR_SERVICES = [
  {
    name: 'Income Certificate',
    description: 'Proof of annual family income',
    href: '#start-income',
  },
  { name: 'Caste Certificate', description: 'SC / ST / OBC category proof', href: '#start-caste' },
  {
    name: 'Domicile Certificate',
    description: 'Proof of residence in the state',
    href: '#start-domicile',
  },
];

const SELECTED_IDS = ['PMS-2026-MH-02231', 'INC-2026-MH-04127', 'RCR-2026-MH-00917'];

/** The list in selection mode. */
export function MyApplicationsBulkSelect() {
  return (
    <DashboardShell nav={NAV} user={USER} navFooter={SIGN_OUT}>
      <PageTitle>Good morning, Ramesh</PageTitle>
      <ApplicationList
        applications={APPLICATIONS}
        defaultSelectedIds={SELECTED_IDS}
        onDownload={handleBulkAction}
        onTrack={handleBulkAction}
      />
    </DashboardShell>
  );
}

/** The page before a first application. */
export function MyApplicationsEmpty() {
  return (
    <DashboardShell nav={NAV} user={USER} navFooter={SIGN_OUT}>
      <div className='flex flex-col gap-1'>
        <PageTitle>Good morning, Ramesh</PageTitle>
        <Body2 className='m-0 text-neutral-700'>
          You haven&apos;t started any applications yet
        </Body2>
      </div>
      <NoApplications popularServices={POPULAR_SERVICES} startHref='#services' />
    </DashboardShell>
  );
}
