interface ISchemeStep {
  title: string;
  description: string;
}

interface ISchemeDate {
  label: string;
  /** Date to show. */
  date: string;
  /** The same date as `YYYY-MM-DD`. */
  dateTime: string;
}

interface ISchemeQuestion {
  question: string;
  answer: string;
}

interface ISchemeDownload {
  title: string;
  href: string;
  /** Type and size of the file, such as `PDF, 240 KB`. */
  note: string;
}

export type { ISchemeDate, ISchemeDownload, ISchemeQuestion, ISchemeStep };
