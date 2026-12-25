import { type TIdentityResult } from '@/components/blocks/otp-verification/types';

const WRONG_OTP = {
  ok: false,
  message: 'Incorrect OTP',
  attemptsLeft: 2,
  maxAttempts: 3,
  lockMinutes: 30,
} as const;

const WRONG_PASSWORD = {
  ok: false,
  message: 'The username or password is not correct.',
  attemptsLeft: 4,
  maxAttempts: 5,
} as const;

/** Stands in for your server. It accepts the OTP 123456 and refuses every password. */
const verify = async (code: string): Promise<TIdentityResult> =>
  code === '123456' ? { ok: true } : WRONG_OTP;

/** Accepts every request. */
const accept = async (): Promise<TIdentityResult> => ({ ok: true });

/** Refuses without saying which detail was wrong. */
const refusePassword = async (): Promise<TIdentityResult> => WRONG_PASSWORD;

/** Opens the page that runs the camera. */
const openFacePage = () => window.location.assign('#face');

export { WRONG_PASSWORD, verify, accept, refusePassword, openFacePage };
