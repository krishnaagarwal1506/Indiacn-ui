import { MapPinned, Target, TriangleAlert, Users } from 'lucide-react';

import {
  formatCount,
  LOW_PROGRESS,
  percentOf,
  sumStates,
} from '@/components/blocks/scheme-dashboard/utils';
import { StatCard, StatCardGroup } from '@/components/ui/stat-card';

import type { IStateEnrolment } from '@/components/blocks/scheme-dashboard/types';

/** Key figures, worked out from the states. */
function SchemeStats({ states }: { states: IStateEnrolment[] }) {
  const total = sumStates(states);
  const low = states.filter(state => percentOf(state) < LOW_PROGRESS).length;

  return (
    <StatCardGroup aria-label='Key figures'>
      <StatCard value={formatCount(total.enrolled)} label='People enrolled' icon={<Users />} />
      <StatCard value={`${percentOf(total)}%`} label='Of the target' icon={<Target />} />
      <StatCard value={states.length} label='States reporting' icon={<MapPinned />} />
      <StatCard
        value={low}
        label={`Below ${LOW_PROGRESS}% of target`}
        icon={<TriangleAlert />}
        attention={low > 0}
      />
    </StatCardGroup>
  );
}

export { SchemeStats };
