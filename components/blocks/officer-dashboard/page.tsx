'use client';

import { useMemo, useState } from 'react';

import { ApplicationQueue } from '@/components/blocks/officer-dashboard/application-queue';
import {
  APPLICATIONS,
  DECIDED,
  HEADER,
  NAV,
  OFFICERS,
  SIGN_OUT,
  USER,
  VOLUME,
} from '@/components/blocks/officer-dashboard/data';
import { OfficerStats } from '@/components/blocks/officer-dashboard/officer-stats';
import { StatusChart } from '@/components/blocks/officer-dashboard/status-chart';
import { countByStatus } from '@/components/blocks/officer-dashboard/utils';
import { VolumeChart } from '@/components/blocks/officer-dashboard/volume-chart';
import { DashboardShell } from '@/components/blocks/portal-shell/dashboard-shell';
import { PageTitle, SectionTitle } from '@/components/blocks/portal-shell/titles';
import { Body2 } from '@/components/ui/typography';

import type { IQueueApplication } from '@/components/blocks/officer-dashboard/types';

/** A department officer's page. Works on sample data: replace it, and the handlers, with your own. */
export default function Page() {
  const [applications, setApplications] = useState(APPLICATIONS);
  const counts = useMemo(() => countByStatus(applications), [applications]);

  const update = (ids: string[], change: Partial<IQueueApplication>) =>
    setApplications(items =>
      items.map(item => (ids.includes(item.id) ? { ...item, ...change } : item)),
    );
  const handleAssign = (ids: string[], officerId: string) =>
    update(ids, { assignedTo: OFFICERS.find(({ id }) => id === officerId)?.name });
  const handleAskDocuments = ({ id }: IQueueApplication) => {
    update([id], { status: 'awaiting-documents' });
    return { message: `${id} is now awaiting documents.` };
  };

  return (
    <DashboardShell header={HEADER} nav={NAV} user={USER} navFooter={SIGN_OUT}>
      <div className='flex flex-col gap-1'>
        <PageTitle>Applications</PageTitle>
        <Body2 className='m-0 text-neutral-700'>
          Revenue Department, Pune office. Updated 12 Apr 2026, 10:00 am.
        </Body2>
      </div>
      <OfficerStats applications={applications} decided={DECIDED} />
      <section className='flex flex-col gap-4'>
        <SectionTitle>Workload</SectionTitle>
        <div className='grid gap-4 xl:grid-cols-2'>
          <VolumeChart volume={VOLUME} />
          <StatusChart counts={counts} />
        </div>
      </section>
      <ApplicationQueue
        applications={applications}
        officers={OFFICERS}
        rowActions={[{ label: 'Ask for documents', onSelect: handleAskDocuments }]}
        pageSize={5}
        onAssign={handleAssign}
      />
    </DashboardShell>
  );
}
