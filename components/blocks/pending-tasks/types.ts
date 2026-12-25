import { ReactNode } from 'react';

/** `pending` and `rejected` tasks wait for the citizen; the others do not. */
type TTaskStatus = 'pending' | 'under-review' | 'approved' | 'rejected';

type TTaskUrgency = 'overdue' | 'soon' | 'later' | 'done';

interface IPendingTask {
  id: string;
  /** What to do, such as "Upload income proof". */
  title: string;
  /** The service and its reference, or the fee. */
  description: string;
  status: TTaskStatus;
  /** The time left in words, and how urgent it is. */
  due: { label: string; urgency: TTaskUrgency };
  /** Page where the task is done, or the receipt of a finished one. */
  action?: { label: string; href: string };
  icon?: ReactNode;
  /** Shown when the row is opened. Give the deadline as a full date. */
  details?: { label: string; value: ReactNode }[];
  /** Adds a "Contact support" link to the details. */
  supportHref?: string;
  /** Start with the details open. */
  defaultOpen?: boolean;
}

export type { IPendingTask, TTaskStatus, TTaskUrgency };
