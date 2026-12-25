import { needsAttention } from '@/components/blocks/pending-tasks/utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

import type { IPendingTask } from '@/components/blocks/pending-tasks/types';

interface IOverdueAlertProps {
  tasks: IPendingTask[];
  /** What happens if the overdue tasks are not done. */
  message?: string;
}

/** Says how many tasks are overdue. Shows nothing when none are. */
function OverdueAlert({ tasks, message }: IOverdueAlertProps) {
  const overdue = tasks.filter(
    task => needsAttention(task) && task.due.urgency === 'overdue',
  ).length;
  if (overdue === 0) return null;

  return (
    <Alert status='error' type='system' dismissible className='mobile:pr-12 rounded-md px-5'>
      <div className='flex min-w-0 flex-1 flex-col gap-1'>
        <AlertTitle>
          {overdue === 1 ? '1 task is overdue' : `${overdue} tasks are overdue`}
        </AlertTitle>
        {message && <AlertDescription>{message}</AlertDescription>}
      </div>
    </Alert>
  );
}

export { OverdueAlert };
