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
import { OrDivider } from '@/components/blocks/sign-in/or-divider';
import { PasswordStep } from '@/components/blocks/sign-in/password-step';
import { TITLE } from '@/components/blocks/sign-in/utils';
import { Button } from '@/components/ui/button';
import { Link } from '@/components/ui/link';

import type {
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
import type { ISignInCredentials } from '@/components/blocks/sign-in/types';

type TSignInStep = 'mobile' | 'password' | 'otp' | 'aadhaar' | 'success';

type TSignInChannel = 'mobile' | 'aadhaar';

interface ISignInProps extends TIdentityFrameProps {
  /** Sends an OTP. Answer the same way whether or not the number has an account. */
  onSendOtp: (mobile: string) => TMaybePromise<TIdentityResult>;
  /** Checks an OTP that was sent to the mobile number, or to the one linked to Aadhaar. */
  onVerifyOtp: (code: string, channel: TSignInChannel) => TMaybePromise<TIdentityResult>;
  onResendOtp: (channel: TSignInChannel) => TMaybePromise<TIdentityResult>;
  /** Offers username and password. */
  onPasswordSignIn?: (credentials: ISignInCredentials) => TMaybePromise<TIdentityResult>;
  /** Offers Aadhaar. Needs `aadhaarConsentText`. */
  onAadhaarStart?: (request: IAadhaarRequest) => TMaybePromise<TIdentityResult>;
  /** What the person agrees to before their Aadhaar number is used. */
  aadhaarConsentText?: ReactNode;
  aadhaarSecurityNote?: ReactNode;
  /** Offers face authentication too, and is called once it was started. Open your face page. */
  onFaceStarted?: () => void;
  /** The person is signed in. Start your redirect here. */
  onSignedIn?: (result: IIdentitySuccess) => void;
  description?: ReactNode;
  registerHref?: string;
  forgotPasswordHref?: string;
  /** Where the button on the success screen goes. */
  continueHref?: string;
  support?: IIdentitySupport;
  resendSeconds?: number;
  /** How long a code works, such as "OTP is valid for 10 minutes". */
  otpValidity?: string;
  initialStep?: TSignInStep;
  /** Fills in the mobile number, for example after registration. */
  initialMobile?: string;
  /** Last result, when the page opens after a failed attempt. */
  initialFailure?: IIdentityFailure;
  /** Set when the person is already locked out. */
  initialLockedUntil?: number;
}

/** Sign in with a mobile OTP, a password or Aadhaar (UX4G 3.4). */
function SignIn({
  layout,
  aside,
  header,
  footer,
  onSendOtp,
  onVerifyOtp,
  onResendOtp,
  onPasswordSignIn,
  onAadhaarStart,
  aadhaarConsentText,
  aadhaarSecurityNote,
  onFaceStarted,
  onSignedIn,
  description = 'Access your government services securely',
  registerHref,
  forgotPasswordHref,
  continueHref,
  support,
  resendSeconds,
  otpValidity,
  initialStep = 'mobile',
  initialMobile = '',
  initialFailure,
  initialLockedUntil,
}: ISignInProps) {
  const { step, moved, goTo } = useFlowStep<TSignInStep>(initialStep);
  const [mobile, setMobile] = useState(initialMobile);
  const [channel, setChannel] = useState<TSignInChannel>('mobile');
  const [masked, setMasked] = useState('');
  const [wait, setWait] = useState(resendSeconds);
  const [lockedUntil, setLockedUntil] = useState(initialLockedUntil);
  const failure = moved ? undefined : initialFailure;

  const goToMobile = () => goTo('mobile');
  const goToPassword = () => goTo('password');
  const goToAadhaar = () => goTo('aadhaar');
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
    method: TAadhaarMethod,
    result: IIdentitySuccess,
  ) => {
    if (method === 'face') {
      onFaceStarted?.();
      return;
    }
    setMasked(maskedAadhaar);
    setChannel('aadhaar');
    setWait(result.resendSeconds ?? resendSeconds);
    goTo('otp');
  };
  const handleSignedIn = (result: IIdentitySuccess) => {
    goTo('success');
    onSignedIn?.(result);
  };
  const handleVerify = (code: string) => onVerifyOtp(code, channel);
  const handleResend = () => onResendOtp(channel);

  const hasAadhaar = onAadhaarStart !== undefined && aadhaarConsentText !== undefined;

  /** The other ways to sign in, and the link to register. */
  const renderAlternatives = (current: 'mobile' | 'password') => {
    const other =
      current === 'password'
        ? { label: 'Sign in with mobile OTP', onClick: goToMobile }
        : onPasswordSignIn && { label: 'Sign in with password', onClick: goToPassword };

    return (
      <>
        {(other || hasAadhaar) && <OrDivider />}
        {hasAadhaar && (
          <Button type='button' variant='outline' size='l' className='w-full' onClick={goToAadhaar}>
            Sign in with Aadhaar
          </Button>
        )}
        {other && (
          <Button
            type='button'
            variant='outline'
            size='l'
            className='w-full'
            onClick={other.onClick}
          >
            {other.label}
          </Button>
        )}
        {registerHref !== undefined && (
          <div className='text-neutral flex flex-wrap items-center justify-center gap-x-1 pt-2 text-sm'>
            New user?
            <Link href={registerHref} size='s' className='mobile:min-h-11'>
              Register here
            </Link>
          </div>
        )}
      </>
    );
  };

  const renderStep = () => {
    if (lockedUntil !== undefined) {
      return (
        <LockedStep
          display='timer'
          lockedUntil={lockedUntil}
          onUnlock={handleUnlock}
          support={support}
          focusOnMount={moved || initialLockedUntil === undefined}
        />
      );
    }

    switch (step) {
      case 'mobile':
        return (
          <MobileStep
            title={TITLE}
            description={description}
            defaultMobile={mobile}
            onSendOtp={onSendOtp}
            onSent={handleSent}
            onLocked={setLockedUntil}
            initialFailure={failure}
            focusOnMount={moved}
            actions={renderAlternatives('mobile')}
          />
        );
      case 'password':
        return (
          onPasswordSignIn && (
            <PasswordStep
              description={description}
              onSubmit={onPasswordSignIn}
              onSignedIn={handleSignedIn}
              onLocked={setLockedUntil}
              forgotPasswordHref={forgotPasswordHref}
              initialFailure={failure}
              focusOnMount={moved}
              actions={renderAlternatives('password')}
            />
          )
        );
      case 'aadhaar':
        return (
          onAadhaarStart && (
            <AadhaarEntryStep
              consentText={aadhaarConsentText}
              securityNote={aadhaarSecurityNote}
              faceEnabled={onFaceStarted !== undefined}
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
            validity={otpValidity}
            onVerify={handleVerify}
            onVerified={handleSignedIn}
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
      case 'success':
        return (
          <ResultStep
            title='Signed in successfully'
            description='You are being redirected to your service.'
            continueHref={continueHref}
            continueLabel='Continue now'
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

export type { ISignInProps, TSignInChannel };
export { SignIn };
