interface IWard {
  id: string;
  /** Number and name, such as `Ward 4, Station Road`. */
  name: string;
  /** Areas in it, which can be searched. */
  areas: string[];
  office: string;
  phone: string;
  councillor: string;
  /** When waste is collected. */
  collection: string;
  /** When water is supplied. */
  water: string;
}

interface IHelpline {
  label: string;
  number: string;
  note?: string;
}

export type { IHelpline, IWard };
