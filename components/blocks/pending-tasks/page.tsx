import { NAV, SIGN_OUT, TASKS, USER } from '@/components/blocks/pending-tasks/data';
import { OverdueAlert } from '@/components/blocks/pending-tasks/overdue-alert';
import { TaskBoard } from '@/components/blocks/pending-tasks/task-board';
import { countAttention } from '@/components/blocks/pending-tasks/utils';
import { DashboardShell } from '@/components/blocks/portal-shell/dashboard-shell';
import { PageTitle } from '@/components/blocks/portal-shell/titles';
import { Body2 } from '@/components/ui/typography';

/** What a citizen still has to do. Replace the sample data with your own. */
export default function Page() {
  const attention = countAttention(TASKS);

  return (
    <DashboardShell nav={NAV} user={USER} navFooter={SIGN_OUT}>
      <div className='flex flex-col gap-1'>
        <PageTitle>Pending Tasks</PageTitle>
        <Body2 className='m-0 text-neutral-700'>
          {attention === 1
            ? '1 task needs your attention'
            : `${attention} tasks need your attention`}
        </Body2>
      </div>
      <OverdueAlert
        tasks={TASKS}
        message='Upload income proof for your Income Certificate before your application is rejected.'
      />
      <TaskBoard tasks={TASKS} completedTitle='Completed today' />
    </DashboardShell>
  );
}
