'use client';

import { ApplicationList } from '@/components/blocks/my-applications/application-list';
import { ApplicationStats } from '@/components/blocks/my-applications/application-stats';
import {
  APPLICATIONS,
  handleBulkAction,
  NAV,
  SIGN_OUT,
  USER,
} from '@/components/blocks/my-applications/data';
import { DashboardShell } from '@/components/blocks/portal-shell/dashboard-shell';
import { PageTitle } from '@/components/blocks/portal-shell/titles';
import { Body2 } from '@/components/ui/typography';

/** A citizen's applications. Replace the sample data and the bulk actions with your own. */
export default function Page() {
  return (
    <DashboardShell nav={NAV} user={USER} navFooter={SIGN_OUT}>
      <div className='flex flex-col gap-1'>
        <PageTitle>Good morning, Ramesh</PageTitle>
        <Body2 className='m-0 text-neutral-700'>Here&apos;s an overview of your applications</Body2>
      </div>
      <ApplicationStats applications={APPLICATIONS} />
      <ApplicationList
        applications={APPLICATIONS}
        onDownload={handleBulkAction}
        onTrack={handleBulkAction}
      />
    </DashboardShell>
  );
}
