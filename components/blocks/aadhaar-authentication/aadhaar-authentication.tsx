'use client';

import { ReactNode, useState } from 'react';

import {
  AadhaarEntryStep,
  type IAadhaarEntryStepProps,
} from '@/components/blocks/aadhaar-authentication/aadhaar-entry-step';
import { OperatorStep } from '@/components/blocks/aadhaar-authentication/operator-step';
import { BackAction } from '@/components/blocks/otp-verification/back-action';
import { describeFailure } from '@/components/blocks/otp-verification/failure-alert';
import { LockedStep } from '@/components/blocks/otp-verification/locked-step';
import { OtpStep } from '@/components/blocks/otp-verification/otp-step';
import { ResultStep } from '@/components/blocks/otp-verification/result-step';
import { useFlowStep } from '@/components/blocks/otp-verification/use-flow-step';
import { FlowActions, FlowHeader, FlowShell } from '@/components/blocks/portal-shell/flow-shell';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { BiometricCapture, type IBiometricCaptureProps } from '@/components/ui/biometric-capture';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import type {
  IAadhaarOperator,
  IAadhaarRequest,
  TAadhaarMethod,
} from '@/components/blocks/aadhaar-authentication/types';
import type { TIdentityFrameProps } from '@/components/blocks/otp-verification/otp-verification';
import type {
  IIdentityFailure,
  IIdentitySuccess,
  IIdentitySupport,
  TIdentityResult,
  TMaybePromise,
} from '@/components/blocks/otp-verification/types';

type TAadhaarStep = 'operator' | 'entry' | 'otp' | 'face' | 'failure' | 'success';

interface IAadhaarAuthenticationProps
  extends Pick<IAadhaarEntryStepProps, 'consentText' | 'title' | 'description' | 'securityNote'>,
    TIdentityFrameProps {
  /** Asks the authentication service to send an OTP, or to start a face check. */
  onStart: (request: IAadhaarRequest) => TMaybePromise<TIdentityResult>;
  onVerifyOtp: (code: string) => TMaybePromise<TIdentityResult>;
  onResendOtp: () => TMaybePromise<TIdentityResult>;
  /** The person was verified. */
  onVerified?: (result: IIdentitySuccess) => void;
  /**
   * Turns on face authentication. Your app runs the camera and the certified service, and moves
   * `stage`. Its `onContinue` is added for you and opens the success screen.
   */
  biometric?: Omit<IBiometricCaptureProps, 'onContinue'>;
  /** Turns on the operator-assisted (VLE) mode. */
  operator?: IAadhaarOperator;
  /** What the citizen agrees to in the operator-assisted mode. */
  operatorConsentText?: ReactNode;
  onCancel?: () => void;
  /** Where to get help during a lockout. */
  support?: IIdentitySupport;
  resendSeconds?: number;
  /** Where the button on the success screen goes. */
  continueHref?: string;
  continueLabel?: string;
  /** Transaction ID for the success screen, when it does not come from `onVerifyOtp`. */
  reference?: string;
  initialStep?: TAadhaarStep;
  /** Last result, when the page opens after a failed attempt. */
  initialFailure?: IIdentityFailure;
  /** Set when the person is already locked out. */
  initialLockedUntil?: number;
}

/** Aadhaar authentication (UX4G 3.4): consent, OTP or face, and every way it can end. */
function AadhaarAuthentication({
  layout,
  aside,
  header,
  footer,
  consentText,
  title,
  description,
  securityNote,
  onStart,
  onVerifyOtp,
  onResendOtp,
  onVerified,
  biometric,
  operator,
  operatorConsentText = 'I agree to an operator helping me with Aadhaar authentication.',
  onCancel,
  support,
  resendSeconds,
  continueHref,
  continueLabel = 'Continue to service',
  reference,
  initialStep,
  initialFailure,
  initialLockedUntil,
}: IAadhaarAuthenticationProps) {
  const firstStep = operator ? 'operator' : 'entry';
  const { step, moved, goTo } = useFlowStep<TAadhaarStep>(initialStep ?? firstStep);
  const [masked, setMasked] = useState('');
  const [wait, setWait] = useState(resendSeconds);
  const [failure, setFailure] = useState<IIdentityFailure>(initialFailure ?? { ok: false });
  const [lockedUntil, setLockedUntil] = useState(initialLockedUntil);
  const [result, setResult] = useState<IIdentitySuccess>();
  const transactionId = result?.reference ?? reference;
  const failureDetail = describeFailure(failure);

  const goToEntry = () => goTo('entry');
  const goToOtp = () => goTo('otp');
  const goToOperator = () => goTo('operator');
  const handleUnlock = () => {
    setLockedUntil(undefined);
    goTo('entry');
  };
  const handleStarted = (
    maskedAadhaar: string,
    method: TAadhaarMethod,
    started: IIdentitySuccess,
  ) => {
    setMasked(maskedAadhaar);
    setWait(started.resendSeconds ?? resendSeconds);
    goTo(method === 'face' ? 'face' : 'otp');
  };
  const handleVerified = (verified: IIdentitySuccess) => {
    setResult(verified);
    goTo('success');
    onVerified?.(verified);
  };
  const handleVerify = async (code: string) => {
    const verdict = await onVerifyOtp(code);
    if (verdict.ok) return verdict;
    if (verdict.lockedUntil !== undefined) {
      setLockedUntil(verdict.lockedUntil);
    } else {
      setFailure(verdict);
      goTo('failure');
    }
    return verdict;
  };
  const handleResend = async () => {
    const sent = await onResendOtp();
    if (!sent.ok && sent.lockedUntil !== undefined) setLockedUntil(sent.lockedUntil);
    return sent;
  };
  const handleFaceContinue = () => handleVerified({ ok: true });
  const handleFaceFallback = () => {
    biometric?.onFallback?.();
    goTo('entry');
  };
  const handleFaceDecline = () => {
    biometric?.onDecline?.();
    goTo('entry');
  };

  const renderStep = () => {
    if (lockedUntil !== undefined) {
      return (
        <LockedStep
          display='timer'
          title='Aadhaar authentication locked'
          description='There were too many failed attempts. You can try again when the countdown ends.'
          lockedUntil={lockedUntil}
          onUnlock={handleUnlock}
          support={support}
          focusOnMount={moved || initialLockedUntil === undefined}
        />
      );
    }

    switch (step) {
      case 'operator':
        return (
          operator && (
            <OperatorStep
              operator={operator}
              consentText={operatorConsentText}
              onProceed={goToEntry}
              onCancel={onCancel}
              focusOnMount={moved}
            />
          )
        );
      case 'entry':
        return (
          <AadhaarEntryStep
            title={title}
            description={description}
            consentText={consentText}
            securityNote={securityNote}
            faceEnabled={biometric !== undefined}
            onSubmit={onStart}
            onStarted={handleStarted}
            onLocked={setLockedUntil}
            focusOnMount={moved}
            back={operator && <BackAction onClick={goToOperator} />}
          />
        );
      case 'otp':
        return (
          <OtpStep
            title='Enter OTP'
            description={
              <>
                Enter the OTP sent to the mobile number linked to your Aadhaar
                {masked && ` (${masked})`}.
              </>
            }
            onVerify={handleVerify}
            onVerified={handleVerified}
            onResend={handleResend}
            resendSeconds={wait}
            support={support}
            focusOnMount={moved}
            back={<BackAction onClick={goToEntry} />}
          />
        );
      case 'face':
        return (
          <>
            <BackAction onClick={goToEntry} />
            <FlowHeader
              title='Face authentication'
              description='Follow the steps on the screen. You can use an OTP instead at any time.'
              focusOnMount={moved}
            />
            {biometric && (
              <BiometricCapture
                {...biometric}
                className={cn('mx-auto', biometric.className)}
                onContinue={handleFaceContinue}
                onDecline={handleFaceDecline}
                onFallback={handleFaceFallback}
              />
            )}
          </>
        );
      case 'failure':
        return (
          <>
            <FlowHeader
              tone='error'
              title='Authentication failed'
              description={failure.message ?? 'The OTP is not correct.'}
              focusOnMount={moved}
            />
            {failureDetail && (
              <Alert status='error'>
                <AlertDescription className='text-sm'>{failureDetail}</AlertDescription>
              </Alert>
            )}
            <FlowActions>
              <Button type='button' size='l' onClick={goToOtp}>
                Try again
              </Button>
              <Button type='button' size='l' variant='outline' onClick={goToEntry}>
                Try a different method
              </Button>
            </FlowActions>
          </>
        );
      case 'success':
        return (
          <ResultStep
            title='Authentication successful'
            description='Your Aadhaar identity has been verified. You can now go on to the service.'
            continueHref={continueHref}
            continueLabel={continueLabel}
            focusOnMount={moved}
          >
            {transactionId && (
              <dl className='m-0 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-neutral-50 p-4'>
                <dt className='text-sm text-neutral-700'>Transaction ID</dt>
                <dd className='text-neutral m-0 text-sm font-semibold break-all'>
                  {transactionId}
                </dd>
              </dl>
            )}
          </ResultStep>
        );
    }
  };

  return (
    <FlowShell layout={layout} aside={aside} header={header} footer={footer}>
      {renderStep()}
    </FlowShell>
  );
}

export type { IAadhaarAuthenticationProps };
export { AadhaarAuthentication };
