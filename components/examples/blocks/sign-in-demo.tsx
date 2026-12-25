'use client';

import { type TIdentityFrameProps } from '@/components/blocks/otp-verification/otp-verification';
import {
  WRONG_PASSWORD,
  verify,
  accept,
  refusePassword,
  openFacePage,
} from '@/components/blocks/sign-in/data';
import { SignIn } from '@/components/blocks/sign-in/sign-in';

export { default as SignInMobile } from '@/components/blocks/sign-in/page';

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

function DemoSignIn(
  props: TIdentityFrameProps &
    Pick<Parameters<typeof SignIn>[0], 'initialStep' | 'initialFailure' | 'initialMobile'>,
) {
  return (
    <SignIn
      onSendOtp={accept}
      onVerifyOtp={verify}
      onResendOtp={accept}
      onPasswordSignIn={refusePassword}
      onAadhaarStart={accept}
      onFaceStarted={openFacePage}
      aadhaarConsentText='I agree to verify my identity with Aadhaar to sign in to this portal.'
      aadhaarSecurityNote='Your Aadhaar details are encrypted and secure'
      registerHref='#register'
      forgotPasswordHref='#forgot-password'
      continueHref='#service'
      resendSeconds={17}
      otpValidity='OTP is valid for 10 minutes'
      {...props}
    />
  );
}

export function SignInColumn() {
  return <DemoSignIn layout='column' aside={<BrandPanel />} />;
}

export function SignInFull() {
  return <DemoSignIn layout='full' />;
}

export function SignInOtp() {
  return <DemoSignIn initialStep='otp' initialMobile='9876500000' />;
}

export function SignInAadhaar() {
  return <DemoSignIn initialStep='aadhaar' />;
}

export function SignInPassword() {
  return <DemoSignIn initialStep='password' />;
}

export function SignInSuccess() {
  return <DemoSignIn initialStep='success' />;
}

export function SignInError() {
  return <DemoSignIn initialStep='password' initialFailure={WRONG_PASSWORD} />;
}
