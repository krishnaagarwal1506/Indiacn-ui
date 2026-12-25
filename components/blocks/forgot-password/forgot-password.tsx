'use client';

import { ReactNode, useState } from 'react';

import { AadhaarEntryStep } from '@/components/blocks/aadhaar-authentication/aadhaar-entry-step';
import { BackAction } from '@/components/blocks/otp-verification/back-action';
import { LockedStep } from '@/components/blocks/otp-verification/locked-step';
import { MobileStep } from '@/components/blocks/otp-verification/mobile-step';
import { OtpStep } from '@/components/blocks/otp-verification/otp-step';
import { ResultStep } from '@/components/blocks/otp-verification/result-step';
import { useFlowStep } from '@/components/blocks/otp-verification/use-flow-step';
import { maskMobile } from '@/components/blocks/otp-verification/utils';
import { FlowShell } from '@/components/blocks/portal-shell/flow-shell';
import { NewPasswordStep } from '@/components/blocks/sign-up/new-password-step';
import { Button } from '@/components/ui/button';

import type { IAadhaarRequest } from '@/components/blocks/aadhaar-authentication/types';
import type { TIdentityFrameProps } from '@/components/blocks/otp-verification/otp-verification';
import type {
  IIdentityFailure,
  IIdentitySuccess,
  IIdentitySupport,
  TIdentityResult,
  TMaybePromise,
} from '@/components/blocks/otp-verification/types';

/*
 * UX4G 3.4 Forgot Password: mobile number, OTP, new password and success, with recovery through
 * Aadhaar for people who cannot use the registered number.
 *
 * Departure from 3.4: the OTP step does not confirm that a code was sent, because that would
 * show which numbers have an account.
 */

type TForgotPasswordStep = 'mobile' | 'aadhaar' | 'otp' | 'password' | 'success';

type TRecoveryChannel = 'mobile' | 'aadhaar';

interface IForgotPasswordProps extends TIdentityFrameProps {
  /** Sends an OTP. Answer the same way whether or not the number has an account. */
  onSendOtp: (mobile: string) => TMaybePromise<TIdentityResult>;
  onVerifyOtp: (code: string, channel: TRecoveryChannel) => TMaybePromise<TIdentityResult>;
  onResendOtp: (channel: TRecoveryChannel) => TMaybePromise<TIdentityResult>;
  /** Saves the new password. The server must check that the OTP step was passed. */
  onResetPassword: (password: string) => TMaybePromise<TIdentityResult>;
  /** The sign-in page, for the back link and the end of the flow. */
  signInHref: string;
  /** Offers recovery through Aadhaar. Needs `aadhaarConsentText`. */
  onAadhaarStart?: (request: IAadhaarRequest) => TMaybePromise<TIdentityResult>;
  /** What the person agrees to before their Aadhaar number is used. */
  aadhaarConsentText?: ReactNode;
  aadhaarSecurityNote?: ReactNode;
  /** Shows "Sign in with email instead". */
  emailSignInHref?: string;
  support?: IIdentitySupport;
  resendSeconds?: number;
  initialStep?: TForgotPasswordStep;
  initialMobile?: string;
  /** Last result, when the page opens after a failed attempt. */
  initialFailure?: IIdentityFailure;
}

/** Reset a password after an OTP, by mobile number or Aadhaar (UX4G 3.4). */
function ForgotPassword({
  layout,
  aside,
  header,
  footer,
  onSendOtp,
  onVerifyOtp,
  onResendOtp,
  onResetPassword,
  signInHref,
  onAadhaarStart,
  aadhaarConsentText,
  aadhaarSecurityNote,
  emailSignInHref,
  support,
  resendSeconds,
  initialStep = 'mobile',
  initialMobile = '',
  initialFailure,
}: IForgotPasswordProps) {
  const { step, moved, goTo } = useFlowStep<TForgotPasswordStep>(initialStep);
  const [mobile, setMobile] = useState(initialMobile);
  const [channel, setChannel] = useState<TRecoveryChannel>('mobile');
  const [masked, setMasked] = useState('');
  const [wait, setWait] = useState(resendSeconds);
  const [lockedUntil, setLockedUntil] = useState<number>();
  const failure = moved ? undefined : initialFailure;

  const goToAadhaar = () => goTo('aadhaar');
  const goToMobile = () => goTo('mobile');
  const goToPassword = () => goTo('password');
  const goToSuccess = () => goTo('success');
  const goBackFromOtp = () => goTo(channel);
  const handleUnlock = () => {
    setLockedUntil(undefined);
    goTo('mobile');
  };
  const handleSent = (sentTo: string, result: IIdentitySuccess) => {
    setMobile(sentTo);
    setChannel('mobile');
    setWait(result.resendSeconds ?? resendSeconds);
    goTo('otp');
  };
  const handleAadhaarStarted = (
    maskedAadhaar: string,
    _method: string,
    result: IIdentitySuccess,
  ) => {
    setMasked(maskedAadhaar);
    setChannel('aadhaar');
    setWait(result.resendSeconds ?? resendSeconds);
    goTo('otp');
  };
  const handleVerify = (code: string) => onVerifyOtp(code, channel);
  const handleResend = () => onResendOtp(channel);

  const hasAadhaar = onAadhaarStart !== undefined && aadhaarConsentText !== undefined;

  const renderStep = () => {
    if (lockedUntil !== undefined) {
      return (
        <LockedStep
          display='timer'
          lockedUntil={lockedUntil}
          onUnlock={handleUnlock}
          support={support}
          focusOnMount
        />
      );
    }

    switch (step) {
      case 'mobile':
        return (
          <MobileStep
            title='Reset password'
            description='Enter your registered mobile number to get a verification code'
            defaultMobile={mobile}
            onSendOtp={onSendOtp}
            onSent={handleSent}
            onLocked={setLockedUntil}
            initialFailure={failure}
            focusOnMount={moved}
            back={<BackAction href={signInHref}>Back to sign in</BackAction>}
            actions={
              <>
                {hasAadhaar && (
                  <Button
                    type='button'
                    variant='outline'
                    size='l'
                    className='w-full'
                    onClick={goToAadhaar}
                  >
                    Recover with Aadhaar
                  </Button>
                )}
                {emailSignInHref !== undefined && (
                  <Button asChild variant='text' size='l' className='w-full'>
                    <a href={emailSignInHref}>Sign in with email instead</a>
                  </Button>
                )}
              </>
            }
          />
        );
      case 'aadhaar':
        return (
          onAadhaarStart && (
            <AadhaarEntryStep
              title='Account recovery'
              description='Use this if you cannot get an OTP on your registered mobile number.'
              consentText={aadhaarConsentText}
              securityNote={aadhaarSecurityNote}
              onSubmit={onAadhaarStart}
              onStarted={handleAadhaarStarted}
              onLocked={setLockedUntil}
              initialFailure={failure}
              focusOnMount={moved}
              back={<BackAction onClick={goToMobile} />}
            />
          )
        );
      case 'otp':
        return (
          <OtpStep
            title='Enter OTP'
            description={
              channel === 'aadhaar'
                ? `Enter the OTP sent to the mobile number linked to Aadhaar ${masked}.`
                : `If ${mobile ? maskMobile(mobile) : 'your number'} is registered with us, you will get an OTP.`
            }
            onVerify={handleVerify}
            onVerified={goToPassword}
            onResend={handleResend}
            resendSeconds={wait}
            support={support}
            initialFailure={failure}
            focusOnMount={moved}
            back={
              <BackAction onClick={goBackFromOtp}>
                {channel === 'aadhaar' ? 'Back' : 'Change mobile number'}
              </BackAction>
            }
          />
        );
      case 'password':
        return (
          <NewPasswordStep
            title='Create new password'
            description='Choose a strong password to secure your account'
            submitLabel='Reset password'
            onSubmit={onResetPassword}
            onDone={goToSuccess}
            focusOnMount={moved}
          />
        );
      case 'success':
        return (
          <ResultStep
            title='Password reset successfully'
            description='Sign in with your new password to continue to government services.'
            continueHref={signInHref}
            continueLabel='Sign in'
            focusOnMount={moved}
          />
        );
    }
  };

  return (
    <FlowShell layout={layout} aside={aside} header={header} footer={footer}>
      {renderStep()}
    </FlowShell>
  );
}

export type { IForgotPasswordProps, TRecoveryChannel };
export { ForgotPassword };
