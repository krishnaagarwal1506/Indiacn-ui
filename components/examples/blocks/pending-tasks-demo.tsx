import { NAV, SIGN_OUT, USER } from '@/components/blocks/pending-tasks/data';
import { TaskBoard } from '@/components/blocks/pending-tasks/task-board';
import { DashboardShell } from '@/components/blocks/portal-shell/dashboard-shell';
import { PageTitle } from '@/components/blocks/portal-shell/titles';
import { Body2 } from '@/components/ui/typography';

export { default as PendingTasksDefault } from '@/components/blocks/pending-tasks/page';

/** The page when nothing is left to do. */
export function PendingTasksEmpty() {
  return (
    <DashboardShell nav={NAV} user={USER} navFooter={SIGN_OUT}>
      <div className='flex flex-col gap-1'>
        <PageTitle>Pending Tasks</PageTitle>
        <Body2 className='m-0 text-neutral-700'>You&apos;re all caught up</Body2>
      </div>
      <TaskBoard tasks={[]} />
    </DashboardShell>
  );
}
