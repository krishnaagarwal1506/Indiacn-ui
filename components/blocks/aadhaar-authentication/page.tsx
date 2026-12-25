'use client';

import { AadhaarAuthentication } from '@/components/blocks/aadhaar-authentication/aadhaar-authentication';
import { SUPPORT, verify, accept, goBack } from '@/components/blocks/aadhaar-authentication/data';

/** Verify a citizen with Aadhaar. Replace the sample data and handlers with your own. */
export default function Page() {
  return (
    <AadhaarAuthentication
      onStart={accept}
      onVerifyOtp={verify}
      onResendOtp={accept}
      onCancel={goBack}
      consentText='I agree to verify my identity with Aadhaar to use this service.'
      operatorConsentText='I consent to operator-assisted Aadhaar authentication. My identity documents have been verified by the VLE.'
      securityNote='Your Aadhaar details are encrypted and secure'
      support={SUPPORT}
      continueHref='#service'
      resendSeconds={17}
    />
  );
}
