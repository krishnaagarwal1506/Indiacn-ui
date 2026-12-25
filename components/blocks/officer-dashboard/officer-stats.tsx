import { CircleCheck, Clock, Inbox, TriangleAlert } from 'lucide-react';

import { isDecided } from '@/components/blocks/officer-dashboard/utils';
import { type IStatCardProps, StatCard, StatCardGroup } from '@/components/ui/stat-card';

import type { IQueueApplication } from '@/components/blocks/officer-dashboard/types';

interface IOfficerStatsProps {
  applications: IQueueApplication[];
  /** Applications decided this week. The queue alone cannot tell. */
  decided: Pick<IStatCardProps, 'value' | 'trend'>;
}

/** Key figures, worked out from the queue. */
function OfficerStats({ applications, decided }: IOfficerStatsProps) {
  const count = (matches: (application: IQueueApplication) => boolean) =>
    applications.filter(matches).length;
  const breached = count(item => item.daysLeft < 0 && !isDecided(item));

  return (
    <StatCardGroup aria-label='Key figures'>
      <StatCard value={count(({ status }) => status === 'new')} label='New' icon={<Inbox />} />
      <StatCard
        value={count(({ status }) => status === 'in-review')}
        label='In review'
        icon={<Clock />}
      />
      <StatCard
        value={breached}
        label='SLA breached'
        icon={<TriangleAlert />}
        attention={breached > 0}
      />
      <StatCard label='Decided this week' icon={<CircleCheck />} {...decided} />
    </StatCardGroup>
  );
}

export { OfficerStats };
