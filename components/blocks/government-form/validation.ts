import { isValidAadhaar } from '@/components/ui/input-aadhaar';

import type {
  IGovernmentFormValues,
  TGovernmentFormErrors,
} from '@/components/blocks/government-form/types';

/** The message for an Aadhaar number that is not complete or has a typing mistake. */
function aadhaarError(aadhaar: string) {
  if (aadhaar.length !== 12) return 'Aadhaar must be 12 digits.';
  return isValidAadhaar(aadhaar) ? undefined : 'Check the Aadhaar number: a digit looks wrong.';
}

/** The message for each field that needs a change. */
function validate(values: IGovernmentFormValues): TGovernmentFormErrors {
  return {
    mobile: /^\d{10}$/.test(values.mobile) ? undefined : 'Mobile number must be 10 digits.',
    email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)
      ? undefined
      : 'Enter a valid email address, such as you@example.com.',
    aadhaar: aadhaarError(values.aadhaar),
    state: values.state ? undefined : 'Select your state of residence.',
    maritalStatus: values.maritalStatus ? undefined : 'Select your marital status.',
    income:
      values.income === null ? 'Set your annual income. Choose ₹0 if you have none.' : undefined,
    confirmed: values.confirmed ? undefined : 'Confirm that the information is accurate.',
    termsAccepted: values.termsAccepted ? undefined : 'Accept the terms and conditions.',
  };
}

export { validate };
