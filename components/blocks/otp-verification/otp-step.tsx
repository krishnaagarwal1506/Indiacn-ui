'use client';

import { Phone } from 'lucide-react';
import { ReactNode, useRef, useState } from 'react';

import { FailureAlert } from '@/components/blocks/otp-verification/failure-alert';
import { IdentityForm } from '@/components/blocks/otp-verification/identity-form';
import { LockedStep } from '@/components/blocks/otp-verification/locked-step';
import { NETWORK_FAILURE } from '@/components/blocks/otp-verification/utils';
import { FlowHeader } from '@/components/blocks/portal-shell/flow-shell';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { InputOTP, InputOTPCountdown } from '@/components/ui/input-otp';
import { Body2 } from '@/components/ui/typography';

import type {
  IIdentityFailure,
  IIdentitySuccess,
  IIdentitySupport,
  TIdentityResult,
  TMaybePromise,
} from '@/components/blocks/otp-verification/types';

/*
 * UX4G 3.4 OTP Verification (Identity & Access): enter, resend, wrong attempt, last attempt,
 * locked and success. The steps are exported on their own, because sign-in, sign-up, password
 * reset, Aadhaar and lockout all use them.
 *
 * The server decides everything that matters here: whether a code is right, how many attempts
 * are left and how long a lockout lasts. The block only shows what the callbacks return.
 */

const DEFAULT_RESEND_SECONDS = 30;

const OTP_LENGTH = 6;

const RETRY_HELP = 'Enter the OTP again';

interface IOtpStepProps {
  /** Checks the code with the server. */
  onVerify: (code: string) => TMaybePromise<TIdentityResult>;
  /** The server accepted the code. */
  onVerified: (result: IIdentitySuccess) => void;
  /** Sends a new code. */
  onResend: () => TMaybePromise<TIdentityResult>;
  title?: ReactNode;
  /** Say where the code was sent, such as "OTP sent to +91 98765 XXXXX". */
  description?: ReactNode;
  /** Sends the code by phone call. Shows the button once resending is allowed. */
  onVoiceCall?: () => TMaybePromise<TIdentityResult>;
  /** Digits in the code. */
  length?: number;
  /** Seconds before a new code can be asked for. 0 allows it at once. */
  resendSeconds?: number;
  /** How long a code works, such as "OTP is valid for 10 minutes". */
  validity?: string;
  submitLabel?: string;
  support?: IIdentitySupport;
  /** Message above the heading, such as an `Alert`. */
  notice?: ReactNode;
  back?: ReactNode;
  /** Last result, when the page opens after a failed attempt. */
  initialFailure?: IIdentityFailure;
  /** Set when the person is already locked out. */
  initialLockedUntil?: number;
  /** Opens just after a lockout ended. */
  initialUnlocked?: boolean;
  focusOnMount?: boolean;
}

/** Enter, resend and verify an OTP, with the lockout that follows too many wrong codes. */
function OtpStep({
  onVerify,
  onVerified,
  onResend,
  title = 'Verify your mobile number',
  description,
  onVoiceCall,
  length = OTP_LENGTH,
  resendSeconds = DEFAULT_RESEND_SECONDS,
  validity,
  submitLabel = 'Verify OTP',
  support,
  notice,
  back,
  initialFailure,
  initialLockedUntil,
  initialUnlocked = false,
  focusOnMount,
}: IOtpStepProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState('');
  const [fieldError, setFieldError] = useState(initialFailure && RETRY_HELP);
  const [lockedUntil, setLockedUntil] = useState(initialLockedUntil);
  const [unlocked, setUnlocked] = useState(initialUnlocked);
  const [moved, setMoved] = useState(false);
  const [waitSeconds, setWaitSeconds] = useState(resendSeconds);
  const [canResend, setCanResend] = useState(resendSeconds <= 0);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState('');
  const [sendFailure, setSendFailure] = useState<IIdentityFailure>();

  const lock = (until: number) => {
    setLockedUntil(until);
    setUnlocked(false);
    setMoved(true);
  };
  const handleUnlock = () => {
    setLockedUntil(undefined);
    setUnlocked(true);
    setMoved(true);
    setCode('');
    setFieldError(undefined);
    setSendFailure(undefined);
    // The old code has probably expired by now.
    setCanResend(true);
  };

  const handleCode = (next: string) => {
    setCode(next);
    setFieldError(undefined);
  };
  const handleValidate = () => {
    const problem = code.length === length ? undefined : `Enter all ${length} digits of the OTP`;
    setFieldError(problem);
    setSent('');
    return problem;
  };
  const handleSubmit = async () => {
    const result = await onVerify(code);
    if (result.ok) onVerified(result);
    else if (result.lockedUntil === undefined) {
      setCode('');
      setFieldError(RETRY_HELP);
    }
    return result;
  };

  const requestCode = async (
    request: () => TMaybePromise<TIdentityResult>,
    confirmation: string,
  ) => {
    if (sending) return;
    setSending(true);
    setSent('');
    setSendFailure(undefined);
    let result: TIdentityResult;
    try {
      result = await request();
    } catch {
      result = NETWORK_FAILURE;
    }
    setSending(false);
    if (!result.ok) {
      if (result.lockedUntil === undefined) setSendFailure(result);
      else lock(result.lockedUntil);
      return;
    }
    setCode('');
    setFieldError(undefined);
    setSent(confirmation);
    setWaitSeconds(result.resendSeconds ?? (resendSeconds || DEFAULT_RESEND_SECONDS));
    setCanResend(false);
    // The button that was pressed is gone, so focus would fall back to the page.
    inputRef.current?.focus();
  };
  const handleResend = () => requestCode(onResend, 'A new OTP has been sent.');
  const handleVoiceCall = () => {
    if (onVoiceCall) void requestCode(onVoiceCall, 'You will get a call with the OTP.');
  };
  const allowResend = () => setCanResend(true);

  if (lockedUntil !== undefined) {
    return (
      <LockedStep
        lockedUntil={lockedUntil}
        onUnlock={handleUnlock}
        support={support}
        back={back}
        focusOnMount={focusOnMount || moved}
      />
    );
  }

  return (
    <>
      {back}
      {unlocked && (
        <Alert status='success' live='polite'>
          <AlertDescription className='text-sm'>
            You can try again now. Ask for a new OTP if the old one has expired.
          </AlertDescription>
        </Alert>
      )}
      {notice}
      <FlowHeader title={title} description={description} focusOnMount={focusOnMount || moved} />
      <IdentityForm
        submitLabel={submitLabel}
        onValidate={handleValidate}
        onSubmit={handleSubmit}
        onLocked={lock}
        // An old failure does not come back once a lockout has ended.
        initialFailure={moved ? undefined : initialFailure}
        fallbackMessage='Incorrect OTP'
        actions={
          <>
            {onVoiceCall && canResend && (
              <Button
                type='button'
                variant='outline'
                size='l'
                className='w-full'
                disabled={sending}
                onClick={handleVoiceCall}
                prefixIcon={<Phone aria-hidden className='size-5' />}
              >
                Get OTP by voice call
              </Button>
            )}
            {validity && <Body2 className='m-0 text-center text-neutral-700'>{validity}</Body2>}
          </>
        }
      >
        <InputOTP
          ref={inputRef}
          label={`${length}-digit OTP`}
          required
          length={length}
          value={code}
          onValueChange={handleCode}
          containerClassName='w-full'
          status={fieldError ? 'error' : 'default'}
          helpText={fieldError ?? (sent || "Didn't receive OTP?")}
          action={
            canResend ? (
              <Button
                type='button'
                variant='text'
                size='s'
                loading={sending}
                onClick={handleResend}
                className='mobile:min-h-11 -mr-3'
              >
                Resend OTP
              </Button>
            ) : (
              <InputOTPCountdown
                seconds={waitSeconds}
                prefix='Resend in'
                onComplete={allowResend}
              />
            )
          }
        />
        {sendFailure && (
          <FailureAlert failure={sendFailure} fallback='We could not send a new OTP. Try again.' />
        )}
      </IdentityForm>
    </>
  );
}

export type { IOtpStepProps };
export { OtpStep };
