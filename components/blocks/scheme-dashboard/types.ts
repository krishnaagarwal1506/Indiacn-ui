import type { TIndiaStateCode } from '@/lib/india-map-data';

interface IStateEnrolment {
  code: TIndiaStateCode;
  name: string;
  enrolled: number;
  target: number;
}

interface IEnrolmentMonth {
  label: string;
  /** Total enrolled by the end of the month. */
  enrolled: number;
  /** Planned total by the end of the month. */
  planned: number;
}

export type { IEnrolmentMonth, IStateEnrolment };
