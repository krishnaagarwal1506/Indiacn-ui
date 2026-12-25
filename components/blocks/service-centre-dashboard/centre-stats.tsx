import { CircleCheck, IndianRupee, Timer, Users } from 'lucide-react';

import { StatCard, StatCardGroup } from '@/components/ui/stat-card';

import type { ICollection } from '@/components/blocks/service-centre-dashboard/types';

interface ICentreStatsProps {
  waiting: number;
  served: number;
  /** Average waiting time in minutes. */
  averageWait: number;
  collections: ICollection[];
}

/** Figures of the day. */
function CentreStats({ waiting, served, averageWait, collections }: ICentreStatsProps) {
  const collected = collections.reduce((total, { amount }) => total + amount, 0);

  return (
    <StatCardGroup aria-label='Today'>
      <StatCard value={waiting} label='Waiting' icon={<Users />} />
      <StatCard value={served} label='Served today' icon={<CircleCheck />} />
      <StatCard value={`${averageWait} min`} label='Average wait' icon={<Timer />} />
      <StatCard
        value={`₹${collected.toLocaleString('en-IN')}`}
        label='Fees collected'
        icon={<IndianRupee />}
      />
    </StatCardGroup>
  );
}

export { CentreStats };
