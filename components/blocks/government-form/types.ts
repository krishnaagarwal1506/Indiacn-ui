interface IGovernmentFormValues {
  /** Ten digits, without the country code. */
  mobile: string;
  email: string;
  /** Twelve digits. Personal data: send it over HTTPS and do not log it. */
  aadhaar: string;
  state: string;
  maritalStatus: string;
  reason: string;
  /** Annual income in lakh rupees. `null` until the citizen sets it. */
  income: number | null;
  confirmed: boolean;
  termsAccepted: boolean;
}

/** The values once every required field is set. */
type TGovernmentFormSubmission = IGovernmentFormValues & { income: number };

type TGovernmentFormField = keyof IGovernmentFormValues;

type TGovernmentFormErrors = Partial<Record<TGovernmentFormField, string>>;

export type {
  IGovernmentFormValues,
  TGovernmentFormErrors,
  TGovernmentFormField,
  TGovernmentFormSubmission,
};
