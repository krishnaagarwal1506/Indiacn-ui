import { type TIdentityResult } from '@/components/blocks/otp-verification/types';

const FAILURE = {
  ok: false,
  message: 'The OTP is not correct.',
  attemptsLeft: 2,
  maxAttempts: 3,
  lockMinutes: 30,
} as const;

const SUPPORT = { label: 'Contact UIDAI support', href: '#uidai-support' };

/** Stands in for your server. It accepts the OTP 123456. */
const verify = async (code: string): Promise<TIdentityResult> =>
  code === '123456' ? { ok: true, reference: 'TXN-2024-AAD-78432' } : FAILURE;

/** Accepts every request. */
const accept = async (): Promise<TIdentityResult> => ({ ok: true });

/** Leaves the flow. */
const goBack = () => window.history.back();

export { FAILURE, SUPPORT, verify, accept, goBack };
