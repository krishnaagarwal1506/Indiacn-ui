'use client';

import { ApplicationQueue } from '@/components/blocks/officer-dashboard/application-queue';
import { HEADER, NAV, OFFICERS, SIGN_OUT, USER } from '@/components/blocks/officer-dashboard/data';
import { OfficerStats } from '@/components/blocks/officer-dashboard/officer-stats';
import { DashboardShell } from '@/components/blocks/portal-shell/dashboard-shell';
import { PageTitle } from '@/components/blocks/portal-shell/titles';

export { default as OfficerDashboardDefault } from '@/components/blocks/officer-dashboard/page';

/** Nothing is assigned from an empty queue. */
const noop = () => {};

/** The same page without charts, for an office with nothing to decide. */
export function OfficerDashboardEmptyQueue() {
  return (
    <DashboardShell header={HEADER} nav={NAV} user={USER} navFooter={SIGN_OUT}>
      <PageTitle>Applications</PageTitle>
      <OfficerStats applications={[]} decided={{ value: 50 }} />
      <ApplicationQueue applications={[]} officers={OFFICERS} onAssign={noop} />
    </DashboardShell>
  );
}
