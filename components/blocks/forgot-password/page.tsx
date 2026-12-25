'use client';

import { verify, accept } from '@/components/blocks/forgot-password/data';
import { ForgotPassword } from '@/components/blocks/forgot-password/forgot-password';

/** Reset a password. Replace the sample data and handlers with your own. */
export default function Page() {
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
    />
  );
}
