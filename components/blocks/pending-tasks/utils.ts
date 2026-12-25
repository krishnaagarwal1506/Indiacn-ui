import type { IPendingTask } from '@/components/blocks/pending-tasks/types';

/** Whether the citizen still has to do something. */
const needsAttention = ({ status }: IPendingTask) => status === 'pending' || status === 'rejected';

/** How many tasks wait for the citizen. */
const countAttention = (tasks: IPendingTask[]) => tasks.filter(needsAttention).length;

export { countAttention, needsAttention };
