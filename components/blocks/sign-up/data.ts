import { type TIdentityResult } from '@/components/blocks/otp-verification/types';

const CATEGORIES = [
  { value: 'general', label: 'General' },
  { value: 'obc', label: 'OBC' },
  { value: 'sc', label: 'SC' },
  { value: 'st', label: 'ST' },
];

/** Stands in for your server. It accepts the OTP 123456. */
const verify = async (code: string): Promise<TIdentityResult> =>
  code === '123456'
    ? { ok: true }
    : { ok: false, message: 'Incorrect OTP', attemptsLeft: 2, maxAttempts: 3, lockMinutes: 30 };

/** Accepts every request. */
const accept = async (): Promise<TIdentityResult> => ({ ok: true });

export { CATEGORIES, verify, accept };
