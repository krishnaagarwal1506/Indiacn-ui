/*
 * UX4G 3.4 Check Eligibility: a start screen, one question per screen, and a result with the
 * criteria behind it. The rules stay with the app, in `onCheck`.
 */

interface IEligibilityOption {
  value: string;
  label: string;
  description?: string;
}

interface IEligibilityQuestion {
  /** Key of the answer in `TEligibilityAnswers`. */
  id: string;
  title: string;
  options: IEligibilityOption[];
  /** Why it is asked, or what to include. */
  description?: string;
}

export type { IEligibilityOption, IEligibilityQuestion };
