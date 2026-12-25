'use client';

import { verify, accept } from '@/components/blocks/forgot-password/data';
import { ForgotPassword } from '@/components/blocks/forgot-password/forgot-password';
import { type TIdentityFrameProps } from '@/components/blocks/otp-verification/otp-verification';

export { default as ForgotPasswordMobile } from '@/components/blocks/forgot-password/page';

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

function DemoForgotPassword(
  props: TIdentityFrameProps &
    Pick<Parameters<typeof ForgotPassword>[0], 'initialStep' | 'initialMobile'>,
) {
  return (
    <ForgotPassword
      onSendOtp={accept}
      onVerifyOtp={verify}
      onResendOtp={accept}
      onResetPassword={accept}
      onAadhaarStart={accept}
      aadhaarConsentText='I agree to verify my identity via Aadhaar OTP for the purpose of password recovery.'
      signInHref='#sign-in'
      emailSignInHref='#email'
      resendSeconds={17}
      {...props}
    />
  );
}

export function ForgotPasswordColumn() {
  return <DemoForgotPassword layout='column' aside={<BrandPanel />} />;
}

export function ForgotPasswordFull() {
  return <DemoForgotPassword layout='full' />;
}

export function ForgotPasswordOtp() {
  return <DemoForgotPassword initialStep='otp' initialMobile='9876500000' />;
}

export function ForgotPasswordNew() {
  return <DemoForgotPassword initialStep='password' />;
}

export function ForgotPasswordSuccess() {
  return <DemoForgotPassword initialStep='success' />;
}

export function ForgotPasswordRecovery() {
  return <DemoForgotPassword initialStep='aadhaar' />;
}
