'use client';

import { CATEGORIES, verify, accept } from '@/components/blocks/sign-up/data';
import { SignUp } from '@/components/blocks/sign-up/sign-up';

/** Create an account. Replace the sample data and handlers with your own. */
export default function Page() {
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
    />
  );
}
