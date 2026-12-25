'use client';

import { type TIdentityFrameProps } from '@/components/blocks/otp-verification/otp-verification';
import { CATEGORIES, verify, accept } from '@/components/blocks/sign-up/data';
import { SignUp } from '@/components/blocks/sign-up/sign-up';

export { default as SignUpMobile } from '@/components/blocks/sign-up/page';

const PROFILE = { name: 'Ramesh Kumar', email: '', category: 'general' };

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
