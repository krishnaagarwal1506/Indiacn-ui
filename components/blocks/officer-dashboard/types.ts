/*
 * Not a UX4G pattern: 3.4 only has the citizen's side. This is IndiaCN's own
 * page for the department officer who decides the applications, built from the
 * same parts and the same shell.
 */

type TQueueStatus = 'new' | 'in-review' | 'awaiting-documents' | 'approved' | 'rejected';

type TQueueSort = 'received' | 'sla';

interface IQueueApplication {
  /** Reference number. Must be unique. */
  id: string;
  applicant: string;
  service: string;
  /** Date as YYYY-MM-DD, so it can be sorted. */
  receivedOn: string;
  status: TQueueStatus;
  /** Working days left against the service limit; negative when it is over. Ignored once decided. */
  daysLeft: number;
  /** Page where the officer works on it. */
  href: string;
  /** Name of the officer it is with. */
  assignedTo?: string;
}

interface IOfficer {
  id: string;
  name: string;
}

/** `error` keeps the dialog open; `message` replaces the default confirmation. */
type TActionResult = void | { error: string } | { message: string };

interface IQueueRowAction {
  label: string;
  onSelect: (application: IQueueApplication) => TActionResult | Promise<TActionResult>;
}

interface IVolumePoint {
  /** Short name of the week or month. */
  label: string;
  received: number;
  decided: number;
}

interface IStatusCount {
  label: string;
  count: number;
}

interface ISortState {
  key: TQueueSort;
  ascending: boolean;
}

export type {
  IOfficer,
  IQueueApplication,
  IQueueRowAction,
  ISortState,
  IStatusCount,
  IVolumePoint,
  TActionResult,
  TQueueSort,
  TQueueStatus,
};
