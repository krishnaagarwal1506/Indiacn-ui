'use client';

import { verify, accept, refusePassword, openFacePage } from '@/components/blocks/sign-in/data';
import { SignIn } from '@/components/blocks/sign-in/sign-in';

/** Sign in with an OTP, a password or Aadhaar. Replace the sample data and handlers with your own. */
export default function Page() {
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
    />
  );
}
