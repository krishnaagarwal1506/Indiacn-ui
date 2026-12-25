'use client';

import { ArrowRight } from 'lucide-react';
import { useState } from 'react';

import { BackAction } from '@/components/blocks/otp-verification/back-action';
import { LockedStep } from '@/components/blocks/otp-verification/locked-step';
import { MobileStep } from '@/components/blocks/otp-verification/mobile-step';
import { OtpStep } from '@/components/blocks/otp-verification/otp-step';
import { ResultStep } from '@/components/blocks/otp-verification/result-step';
import { useFlowStep } from '@/components/blocks/otp-verification/use-flow-step';
import { maskMobile } from '@/components/blocks/otp-verification/utils';
import { FlowShell } from '@/components/blocks/portal-shell/flow-shell';
import { NewPasswordStep } from '@/components/blocks/sign-up/new-password-step';
import { ProfileStep } from '@/components/blocks/sign-up/profile-step';
import { Button } from '@/components/ui/button';
import { Link } from '@/components/ui/link';
import { Tag } from '@/components/ui/tag';

import type { TIdentityFrameProps } from '@/components/blocks/otp-verification/otp-verification';
import type {
  IIdentityFailure,
  IIdentitySuccess,
  IIdentitySupport,
  TIdentityResult,
  TMaybePromise,
} from '@/components/blocks/otp-verification/types';
import type { ISignUpProfile } from '@/components/blocks/sign-up/types';

const EMPTY_PROFILE: ISignUpProfile = { name: '', email: '', category: '' };

type TSignUpStep = 'mobile' | 'otp' | 'profile' | 'password' | 'success';

interface ISignUpProps extends TIdentityFrameProps {
  /** Sends an OTP. Answer the same way when the number already has an account. */
  onSendOtp: (mobile: string) => TMaybePromise<TIdentityResult>;
  onVerifyOtp: (code: string) => TMaybePromise<TIdentityResult>;
  onResendOtp: () => TMaybePromise<TIdentityResult>;
  /** Creates the account, once everything is filled in. */
  onCreateAccount: (
    account: ISignUpProfile & { mobile: string; password: string },
  ) => TMaybePromise<TIdentityResult>;
  onCreated?: (result: IIdentitySuccess) => void;
  /** Options of the category field. Without them the field is not shown. */
  categories?: { value: string; label: string }[];
  signInHref?: string;
  /** Shows "Link Aadhaar now" on the success screen. */
  linkAadhaarHref?: string;
  /** Where the success screen leads. */
  continueHref?: string;
  support?: IIdentitySupport;
  resendSeconds?: number;
  initialStep?: TSignUpStep;
  initialMobile?: string;
  initialProfile?: ISignUpProfile;
  /** Last result, when the page opens after a failed attempt. */
  initialFailure?: IIdentityFailure;
}

/** Create an account with a verified mobile number (UX4G 3.4 Sign Up). */
function SignUp({
  layout,
  aside,
  header,
  footer,
  onSendOtp,
  onVerifyOtp,
  onResendOtp,
  onCreateAccount,
  onCreated,
  categories,
  signInHref,
  linkAadhaarHref,
  continueHref,
  support,
  resendSeconds,
  initialStep = 'mobile',
  initialMobile = '',
  initialProfile = EMPTY_PROFILE,
  initialFailure,
}: ISignUpProps) {
  const { step, moved, goTo } = useFlowStep<TSignUpStep>(initialStep);
  const [mobile, setMobile] = useState(initialMobile);
  const [profile, setProfile] = useState(initialProfile);
  const [wait, setWait] = useState(resendSeconds);
  const [lockedUntil, setLockedUntil] = useState<number>();
  const failure = moved ? undefined : initialFailure;

  const goToMobile = () => goTo('mobile');
  const goToProfile = () => goTo('profile');
  const goToPassword = () => goTo('password');
  const handleUnlock = () => {
    setLockedUntil(undefined);
    goTo('mobile');
  };
  const handleSent = (sentTo: string, result: IIdentitySuccess) => {
    setMobile(sentTo);
    setWait(result.resendSeconds ?? resendSeconds);
    goTo('otp');
  };
  const handleCreate = (password: string) =>
    onCreateAccount({
      mobile,
      password,
      name: profile.name.trim(),
      email: profile.email.trim(),
      category: profile.category,
    });
  const handleCreated = (result: IIdentitySuccess) => {
    goTo('success');
    onCreated?.(result);
  };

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
            title='Create your account'
            description='Enter your mobile number to get started'
            defaultMobile={mobile}
            onSendOtp={onSendOtp}
            onSent={handleSent}
            onLocked={setLockedUntil}
            initialFailure={failure}
            focusOnMount={moved}
            actions={
              signInHref !== undefined && (
                <div className='text-neutral flex flex-wrap items-center justify-center gap-x-1 pt-2 text-sm'>
                  Already have an account?
                  <Link href={signInHref} size='s' className='mobile:min-h-11'>
                    Sign in
                  </Link>
                </div>
              )
            }
          />
        );
      case 'otp':
        return (
          <OtpStep
            title='Verify your mobile'
            description={
              mobile
                ? `Enter the 6-digit OTP sent to ${maskMobile(mobile)}`
                : 'Enter the 6-digit OTP sent to your mobile'
            }
            onVerify={onVerifyOtp}
            onVerified={goToProfile}
            onResend={onResendOtp}
            resendSeconds={wait}
            support={support}
            initialFailure={failure}
            focusOnMount={moved}
            back={<BackAction onClick={goToMobile}>Change mobile number</BackAction>}
          />
        );
      case 'profile':
        return (
          <ProfileStep
            profile={profile}
            onProfileChange={setProfile}
            onContinue={goToPassword}
            mobile={mobile}
            categories={categories}
            focusOnMount={moved}
          />
        );
      case 'password':
        return (
          <NewPasswordStep
            title='Set a password'
            submitLabel='Create account'
            onSubmit={handleCreate}
            onDone={handleCreated}
            focusOnMount={moved}
            back={<BackAction onClick={goToProfile} />}
          />
        );
      case 'success':
        return (
          <ResultStep
            title='Account created'
            description={profile.name ? `Welcome, ${profile.name}` : 'Welcome'}
            continueHref={linkAadhaarHref === undefined ? continueHref : undefined}
            continueLabel='Browse services'
            focusOnMount={moved}
          >
            {linkAadhaarHref !== undefined && (
              <div className='flex flex-col items-center gap-3'>
                <Tag>Recommended</Tag>
                <Button asChild size='l' className='w-full' suffixIcon={<ArrowRight aria-hidden />}>
                  <a href={linkAadhaarHref}>Link Aadhaar now</a>
                </Button>
                {continueHref !== undefined && (
                  <Button asChild size='l' variant='outline' className='w-full'>
                    <a href={continueHref}>Skip and browse services</a>
                  </Button>
                )}
                <div className='text-center text-sm text-neutral-700'>
                  You can link Aadhaar later from your profile
                </div>
              </div>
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

export type { ISignUpProps };
export { SignUp };
