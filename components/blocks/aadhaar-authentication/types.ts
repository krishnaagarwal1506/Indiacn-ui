/*
 * UX4G 3.4 Aadhaar Authentication Gate: consent and entry, OTP, face, success, failure, lockout
 * and the operator-assisted (VLE) mode.
 *
 * Departures from 3.4:
 * - Consent is asked for with the number, before anything is sent. 3.4 asks for it only in the
 *   operator mode, although its own accessibility notes require it everywhere.
 * - The number is readable while it is typed and hidden once the field loses focus. 3.4 hides
 *   it all the time, which makes 12 digits hard to check.
 * - Nothing here makes a claim about storage, encryption or UIDAI. You pass that text in.
 */

type TAadhaarMethod = 'otp' | 'face';

interface IAadhaarRequest {
  /** 12 digits. Send it over HTTPS and do not log or keep it. */
  aadhaar: string;
  method: TAadhaarMethod;
}

interface IAadhaarOperator {
  name: string;
  /** Operator number, such as `VLE-MH-2024-00387`. */
  id: string;
  /** Such as who certified the operator. */
  note?: string;
}

export type { IAadhaarOperator, IAadhaarRequest, TAadhaarMethod };
