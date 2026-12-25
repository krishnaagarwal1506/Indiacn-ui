import { ReactNode } from 'react';

interface IService {
  id: string;
  name: string;
  department: string;
  /** Page about the service. */
  href: string;
  /** Start of the application. */
  applyHref: string;
  /** Fee in rupees. `0` shows as "Free". */
  fee: number;
  /** Delivery time as people read it, such as "7 days" or "On delivery". */
  time: string;
  /** Delivery time in days for the filter, `0` for the same day. Leave out if it varies. */
  days?: number;
  /** State it is offered in. Leave out for a service offered in every state. */
  state?: string;
  /** Group in the row of chips, such as "Certificates". */
  kind?: string;
  /** What the person gets, such as "₹6,000 a year". Cards show it instead of the time. */
  benefit?: string;
  icon?: ReactNode;
}

interface IServiceCategory {
  name: string;
  href: string;
  /** Number of services in it. */
  count: number;
  icon: ReactNode;
}

type TServiceFee = 'all' | 'free' | 'paid';

type TServiceTime = 'any' | 'same-day' | 'week' | 'month';

type TServiceSort = 'relevance' | 'fastest' | 'fee' | 'name';

interface IServiceFilters {
  /** Selected chip, or `all`. */
  kind: string;
  /** Selected state, or an empty string for all. */
  state: string;
  departments: string[];
  fee: TServiceFee;
  time: TServiceTime;
  sort: TServiceSort;
}

interface IServicePageProps {
  /** Replaces the default portal header. */
  header?: ReactNode;
  footer?: ReactNode;
}

export type {
  IService,
  IServiceCategory,
  IServiceFilters,
  IServicePageProps,
  TServiceFee,
  TServiceSort,
  TServiceTime,
};
