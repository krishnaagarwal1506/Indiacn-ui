'use client';

import { useState } from 'react';

import {
  OtpVerification,
  type TIdentityFrameProps,
} from '@/components/blocks/otp-verification/otp-verification';

import type { TIdentityResult } from '@/components/blocks/otp-verification/types';

const FAILURE = {
  ok: false,
  message: 'Incorrect OTP',
  attemptsLeft: 2,
  maxAttempts: 3,
  lockMinutes: 30,
} as const;
const LAST_ATTEMPT = { ...FAILURE, attemptsLeft: 1 } as const;
const SUPPORT = { label: 'Call 1800-XXX-XXXX', href: '#help' };

/** Stands in for your server. It accepts 123456. */
const verify = async (code: string): Promise<TIdentityResult> =>
  code === '123456' ? { ok: true } : FAILURE;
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

function EnterOtp(frame: TIdentityFrameProps) {
  return (
    <OtpVerification
      {...frame}
      description='OTP sent to +91 98765 XXXXX'
      resendSeconds={17}
      onVerify={verify}
      onResend={accept}
      onVoiceCall={accept}
      onBack={goBack}
      backLabel='Change mobile number'
      continueHref='#dashboard'
      support={SUPPORT}
    />
  );
}

export function OtpVerificationEnter() {
  return <EnterOtp />;
}

export function OtpVerificationColumn() {
  return <EnterOtp layout='column' aside={<BrandPanel />} />;
}

export function OtpVerificationFull() {
  return <EnterOtp layout='full' />;
}

export function OtpVerificationResend() {
  return (
    <OtpVerification
      description='OTP sent to +91 98765 XXXXX'
      resendSeconds={0}
      onVerify={verify}
      onResend={accept}
      onVoiceCall={accept}
      onBack={goBack}
    />
  );
}

export function OtpVerificationWrong() {
  return (
    <OtpVerification
      description='OTP sent to +91 98765 XXXXX'
      initialFailure={FAILURE}
      onVerify={verify}
      onResend={accept}
      onBack={goBack}
    />
  );
}

export function OtpVerificationLast() {
  return (
    <OtpVerification
      description='OTP sent to +91 98765 XXXXX'
      initialFailure={LAST_ATTEMPT}
      onVerify={verifyLast}
      onResend={accept}
      onBack={goBack}
      support={SUPPORT}
    />
  );
}

export function OtpVerificationLocked() {
  // Your server sends this time.
  const [lockedUntil] = useState(() => Date.now() + 1723 * 1000);

  return (
    <OtpVerification
      description='OTP sent to +91 98765 XXXXX'
      initialLockedUntil={lockedUntil}
      onVerify={verify}
      onResend={accept}
      onBack={goBack}
      support={SUPPORT}
    />
  );
}

export function OtpVerificationSuccess() {
  return (
    <OtpVerification
      initialStep='success'
      successDescription='Taking you to your dashboard.'
      continueHref='#dashboard'
      onVerify={verify}
      onResend={accept}
    />
  );
}
