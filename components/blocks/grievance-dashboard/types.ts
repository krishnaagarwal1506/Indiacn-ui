interface IGrievanceCategory {
  label: string;
  /** Grievances that are still open. */
  open: number;
}

interface IGrievanceOffice {
  id: string;
  name: string;
  open: number;
  /** Open for longer than the time limit. */
  overdue: number;
  /** Average days to close one. */
  averageDays: number;
}

interface IEscalatedGrievance {
  id: string;
  subject: string;
  office: string;
  /** Days past the time limit. */
  daysOver: number;
  /** Officer level it is with now, such as "Level 2: District". */
  level: string;
  href: string;
}

export type { IEscalatedGrievance, IGrievanceCategory, IGrievanceOffice };
