'use client';

import { useState } from 'react';

import { AuthLockout } from '@/components/blocks/auth-lockout/auth-lockout';

import type { TIdentityFrameProps } from '@/components/blocks/otp-verification/otp-verification';
import type { TIdentityResult } from '@/components/blocks/otp-verification/types';

const FIRST_FAILURE = {
  ok: false,
  message: 'Incorrect OTP',
  attemptsLeft: 2,
  maxAttempts: 3,
  lockMinutes: 30,
} as const;
const FINAL_ATTEMPT = { ...FIRST_FAILURE, attemptsLeft: 1 } as const;
const SUPPORT = { label: 'Call 1800-XXX-XXXX', href: '#help' };

/** Stands in for your server. It accepts 123456. */
const verify = async (code: string): Promise<TIdentityResult> =>
  code === '123456' ? { ok: true } : FIRST_FAILURE;
/** Locks after a wrong code, as a server does on the last attempt. */
const verifyLast = async (code: string): Promise<TIdentityResult> =>
  code === '123456' ? { ok: true } : { ok: false, lockedUntil: Date.now() + 30 * 60 * 1000 };
/** Accepts every request. */
const accept = async (): Promise<TIdentityResult> => ({ ok: true });
/** Leaves the flow. */
const goBack = () => window.history.back();

function BrandPanel() {
  return (
    <div className='flex max-w-md flex-col gap-4'>
      <div className='text-3xl leading-tight font-semibold'>
        Secure digital access to government services
      </div>
      <div className='text-lg'>
        Use certificates, documents and identity services with one citizen account.
      </div>
    </div>
  );
}

function DemoLockout(props: TIdentityFrameProps & Partial<Parameters<typeof AuthLockout>[0]>) {
  return (
    <AuthLockout
      description='Enter the 6-digit code sent to +91 98XXX XXXXX'
      resendSeconds={17}
      onVerify={verify}
      onResend={accept}
      onBack={goBack}
      support={SUPPORT}
      continueHref='#dashboard'
      {...props}
    />
  );
}

export function AuthLockoutEntry() {
  return <DemoLockout />;
}

export function AuthLockoutColumn() {
  return <DemoLockout layout='column' aside={<BrandPanel />} />;
}

export function AuthLockoutFull() {
  return <DemoLockout layout='full' />;
}

export function AuthLockoutFirstAttempt() {
  return <DemoLockout initialFailure={FIRST_FAILURE} />;
}

export function AuthLockoutFinalAttempt() {
  return <DemoLockout initialFailure={FINAL_ATTEMPT} onVerify={verifyLast} />;
}

export function AuthLockoutLocked() {
  // Your server sends this time.
  const [lockedUntil] = useState(() => Date.now() + 1723 * 1000);

  return <DemoLockout initialLockedUntil={lockedUntil} />;
}

export function AuthLockoutUnlocked() {
  return <DemoLockout initialUnlocked />;
}

export function AuthLockoutSuspicious() {
  return (
    <DemoLockout
      suspicious
      description='A verification code has been sent to your registered number for security verification.'
    />
  );
}
