/** What a callback returns when the server refused. */
interface IIdentityFailure {
  ok: false;
  /** Shown as it is. Do not say whether an account exists. */
  message?: string;
  /** Attempts left before a lockout. */
  attemptsLeft?: number;
  /** Attempts allowed in total. With `attemptsLeft` it shows "Attempt 2 of 3". */
  maxAttempts?: number;
  /** Length of the lockout that follows the last attempt. */
  lockMinutes?: number;
  /** Set when the person is locked out now: when it ends, in milliseconds since 1970. */
  lockedUntil?: number;
}

/** What a callback returns when the server accepted. */
interface IIdentitySuccess {
  ok: true;
  /** Transaction or reference number to show on the success screen. */
  reference?: string;
  /** After a code was sent: seconds before another can be asked for. */
  resendSeconds?: number;
}

type TIdentityResult = IIdentitySuccess | IIdentityFailure;

type TMaybePromise<T> = T | Promise<T>;

interface IIdentitySupport {
  /** Such as "Call 1800-XXX-XXXX". */
  label: string;
  href: string;
}

export type {
  IIdentityFailure,
  IIdentitySuccess,
  IIdentitySupport,
  TIdentityResult,
  TMaybePromise,
};
