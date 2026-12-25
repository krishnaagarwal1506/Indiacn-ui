import { CircleCheck, Clock, Inbox, TriangleAlert } from 'lucide-react';

import { type IStatCardProps, StatCard, StatCardGroup } from '@/components/ui/stat-card';

import type { IGrievanceOffice } from '@/components/blocks/grievance-dashboard/types';

interface IGrievanceStatsProps {
  offices: IGrievanceOffice[];
  /** Closed in the period. The open list cannot tell. */
  closed: Pick<IStatCardProps, 'value' | 'trend'>;
  /** Allowed days to close a grievance. */
  limitDays: number;
}

/** Key figures, worked out from the offices. */
function GrievanceStats({ offices, closed, limitDays }: IGrievanceStatsProps) {
  const open = offices.reduce((total, office) => total + office.open, 0);
  const overdue = offices.reduce((total, office) => total + office.overdue, 0);
  const late = offices.filter(({ averageDays }) => averageDays > limitDays).length;

  return (
    <StatCardGroup aria-label='Key figures'>
      <StatCard value={open} label='Open' icon={<Inbox />} />
      <StatCard value={overdue} label='Overdue' icon={<TriangleAlert />} attention={overdue > 0} />
      <StatCard value={late} label={`Offices over ${limitDays} days`} icon={<Clock />} />
      <StatCard label='Closed this month' icon={<CircleCheck />} {...closed} />
    </StatCardGroup>
  );
}

export { GrievanceStats };
