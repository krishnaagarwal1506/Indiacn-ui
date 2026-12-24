'use client';

import { useCallback, useMemo, useState } from 'react';

import { AadhaarAuthentication } from '@/components/blocks/aadhaar-authentication';
import {
  type TIdentityFrameProps,
  type TIdentityResult,
} from '@/components/blocks/otp-verification';
import { type TBiometricCaptureStage } from '@/components/ui/biometric-capture';

const FAILURE = {
  ok: false,
  message: 'The OTP is not correct.',
  attemptsLeft: 2,
  maxAttempts: 3,
  lockMinutes: 30,
} as const;
const OPERATOR = {
  name: 'Ramesh Kumar',
  id: 'VLE-MH-2024-00387',
  note: 'Certified by MeitY',
};
const SUPPORT = { label: 'Contact UIDAI support', href: '#uidai-support' };

/** Stands in for your server. It accepts the OTP 123456. */
const verify = async (code: string): Promise<TIdentityResult> =>
  code === '123456' ? { ok: true, reference: 'TXN-2024-AAD-78432' } : FAILURE;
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

function DemoAadhaar(
  props: TIdentityFrameProps &
    Pick<
      Parameters<typeof AadhaarAuthentication>[0],
      | 'initialStep'
      | 'initialFailure'
      | 'initialLockedUntil'
      | 'operator'
      | 'reference'
      | 'biometric'
    >,
) {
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
      {...props}
    />
  );
}

export function AadhaarAuthenticationEntry() {
  return <DemoAadhaar />;
}

export function AadhaarAuthenticationColumn() {
  return <DemoAadhaar layout='column' aside={<BrandPanel />} />;
}

export function AadhaarAuthenticationFull() {
  return <DemoAadhaar layout='full' />;
}

export function AadhaarAuthenticationOtp() {
  return <DemoAadhaar initialStep='otp' />;
}

export function AadhaarAuthenticationFace() {
  // Your app moves the stage, from real camera and verification results.
  const [stage, setStage] = useState<TBiometricCaptureStage>('consent');
  const handleAllow = useCallback(() => setStage('camera-permission'), []);
  const biometric = useMemo(
    () => ({
      stage,
      description:
        stage === 'consent'
          ? 'Example text: say what is captured, what it is matched against and what is stored.'
          : 'Allow the camera for this site to go on.',
      labels: { decline: 'Use OTP instead' },
      onAllow: handleAllow,
    }),
    [stage, handleAllow],
  );

  return <DemoAadhaar initialStep='face' biometric={biometric} />;
}

export function AadhaarAuthenticationSuccess() {
  return <DemoAadhaar initialStep='success' reference='TXN-2024-AAD-78432' />;
}

export function AadhaarAuthenticationFailure() {
  return <DemoAadhaar initialStep='failure' initialFailure={FAILURE} />;
}

export function AadhaarAuthenticationLocked() {
  // Your server sends this time.
  const [lockedUntil] = useState(() => Date.now() + 85500 * 1000);

  return <DemoAadhaar initialLockedUntil={lockedUntil} />;
}

export function AadhaarAuthenticationOperator() {
  return <DemoAadhaar operator={OPERATOR} />;
}
