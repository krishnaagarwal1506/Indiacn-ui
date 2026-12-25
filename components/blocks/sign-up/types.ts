interface ISignUpProfile {
  name: string;
  email: string;
  /** Value of the chosen category, or an empty string when none are offered. */
  category: string;
}

export type { ISignUpProfile };
