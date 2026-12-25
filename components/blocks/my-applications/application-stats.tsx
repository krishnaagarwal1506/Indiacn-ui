import { StatCard, StatCardGroup } from '@/components/ui/stat-card';

import type {
  ICitizenApplication,
  TApplicationStatus,
} from '@/components/blocks/my-applications/types';

/** Totals, worked out from the applications. */
function ApplicationStats({ applications }: { applications: ICitizenApplication[] }) {
  const count = (status: TApplicationStatus) =>
    applications.filter(application => application.status === status).length;
  const waiting = count('needs-action');

  return (
    <StatCardGroup aria-label='Totals'>
      <StatCard value={count('active')} label='Active' />
      <StatCard value={waiting} label='Needs attention' attention={waiting > 0} />
      <StatCard value={count('completed')} label='Completed' />
      <StatCard value={applications.length} label='Total' />
    </StatCardGroup>
  );
}

export { ApplicationStats };
