import type {
  IQueueApplication,
  IStatusCount,
  TQueueStatus,
} from '@/components/blocks/officer-dashboard/types';

const GENERIC_ERROR = 'Something went wrong. Please try again.';

const STATUS = {
  new: { label: 'New', color: 'info' },
  'in-review': { label: 'In review', color: 'primary' },
  'awaiting-documents': { label: 'Awaiting documents', color: 'warning' },
  approved: { label: 'Approved', color: 'success' },
  rejected: { label: 'Rejected', color: 'error' },
} as const;

/** Whether the application has a decision, so nobody has to work on it. */
const isDecided = ({ status }: IQueueApplication) => status === 'approved' || status === 'rejected';

/** `1 application`, `3 applications`. */
const countApplications = (count: number) =>
  `${count} ${count === 1 ? 'application' : 'applications'}`;

const STATUS_KEYS = Object.keys(STATUS) as TQueueStatus[];

/** Number of applications in each status, for the chart. */
const countByStatus = (applications: IQueueApplication[]): IStatusCount[] =>
  STATUS_KEYS.map(key => ({
    label: STATUS[key].label,
    count: applications.filter(({ status }) => status === key).length,
  }));

export { GENERIC_ERROR, STATUS, STATUS_KEYS, countApplications, countByStatus, isDecided };
