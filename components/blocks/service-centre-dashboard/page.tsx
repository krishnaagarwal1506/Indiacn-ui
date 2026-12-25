'use client';

import { DashboardShell } from '@/components/blocks/portal-shell/dashboard-shell';
import { PageHeading } from '@/components/blocks/portal-shell/page-heading';
import { SignOutButton } from '@/components/blocks/portal-shell/sign-out-button';
import { CentreStats } from '@/components/blocks/service-centre-dashboard/centre-stats';
import { CollectionCard } from '@/components/blocks/service-centre-dashboard/collection-card';
import { CounterPanel } from '@/components/blocks/service-centre-dashboard/counter-panel';
import {
  AVERAGE_WAIT,
  COLLECTIONS,
  HEADER,
  NAV,
  SERVED_EARLIER,
  TOKENS,
  USER,
} from '@/components/blocks/service-centre-dashboard/data';
import { useTokenQueue } from '@/components/blocks/service-centre-dashboard/use-token-queue';
import { WaitingList } from '@/components/blocks/service-centre-dashboard/waiting-list';

/** One counter of a service centre. Replace the sample data, and the hook with your own queue. */
export default function Page() {
  const { waiting, current, doneCount, finish } = useTokenQueue(TOKENS);

  return (
    <DashboardShell header={HEADER} nav={NAV} user={USER} navFooter={<SignOutButton />}>
      <PageHeading title='Counter 3' description='Ward 12 office. Open until 5:00 pm.' />
      <CentreStats
        waiting={waiting.length}
        served={SERVED_EARLIER + doneCount}
        averageWait={AVERAGE_WAIT}
        collections={COLLECTIONS}
      />
      <div className='grid items-start gap-5 xl:grid-cols-[22rem_minmax(0,1fr)]'>
        <div className='flex min-w-0 flex-col gap-5'>
          <CounterPanel
            counter='At the counter'
            current={current}
            next={waiting[0]}
            onFinish={finish}
          />
          <CollectionCard collections={COLLECTIONS} />
        </div>
        <WaitingList tokens={waiting} />
      </div>
    </DashboardShell>
  );
}
