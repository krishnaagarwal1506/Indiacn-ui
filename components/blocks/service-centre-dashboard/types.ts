type TTokenStatus = 'waiting' | 'serving' | 'done' | 'no-show';

interface IToken {
  /** Number on the slip, such as `A-014`. */
  id: string;
  service: string;
  /** Time the slip was taken, as people read it. */
  takenAt: string;
  status: TTokenStatus;
  /** Senior citizens, pregnant women and people with disabilities go first. */
  priority?: boolean;
}

interface ICollection {
  id: string;
  service: string;
  count: number;
  /** In rupees. */
  amount: number;
}

export type { ICollection, IToken, TTokenStatus };
