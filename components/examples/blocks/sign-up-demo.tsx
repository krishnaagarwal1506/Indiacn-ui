'use client';

import {
  type TIdentityFrameProps,
  type TIdentityResult,
} from '@/components/blocks/otp-verification';
import { SignUp } from '@/components/blocks/sign-up';

const CATEGORIES = [
  { value: 'general', label: 'General' },
  { value: 'obc', label: 'OBC' },
  { value: 'sc', label: 'SC' },
  { value: 'st', label: 'ST' },
];
const PROFILE = { name: 'Ramesh Kumar', email: '', category: 'general' };

/** Stands in for your server. It accepts the OTP 123456. */
const verify = async (code: string): Promise<TIdentityResult> =>
  code === '123456'
    ? { ok: true }
    : { ok: false, message: 'Incorrect OTP', attemptsLeft: 2, maxAttempts: 3, lockMinutes: 30 };
/** Accepts every request. */
const accept = async (): Promise<TIdentityResult> => ({ ok: true });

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

function DemoSignUp(
  props: TIdentityFrameProps &
    Pick<Parameters<typeof SignUp>[0], 'initialStep' | 'initialMobile' | 'initialProfile'>,
) {
  return (
    <SignUp
      onSendOtp={accept}
      onVerifyOtp={verify}
      onResendOtp={accept}
      onCreateAccount={accept}
      categories={CATEGORIES}
      signInHref='#sign-in'
      linkAadhaarHref='#link-aadhaar'
      continueHref='#services'
      resendSeconds={17}
      {...props}
    />
  );
}

export function SignUpMobile() {
  return <DemoSignUp />;
}

export function SignUpColumn() {
  return <DemoSignUp layout='column' aside={<BrandPanel />} />;
}

export function SignUpFull() {
  return <DemoSignUp layout='full' />;
}

export function SignUpOtp() {
  return <DemoSignUp initialStep='otp' initialMobile='9876500000' />;
}

export function SignUpProfile() {
  return <DemoSignUp initialStep='profile' initialMobile='9876500000' />;
}

export function SignUpPassword() {
  return <DemoSignUp initialStep='password' initialMobile='9876500000' initialProfile={PROFILE} />;
}

export function SignUpSuccess() {
  return <DemoSignUp initialStep='success' initialProfile={PROFILE} />;
}
