'use client';

import { ReactNode, useState } from 'react';

import { IdentityForm } from '@/components/blocks/otp-verification/identity-form';
import { checkMobile, MobileField } from '@/components/blocks/otp-verification/mobile-field';
import { FlowHeader } from '@/components/blocks/portal-shell/flow-shell';
import { useIsMounted } from '@/components/blocks/portal-shell/use-is-mounted';

import type {
  IIdentityFailure,
  IIdentitySuccess,
  TIdentityResult,
  TMaybePromise,
} from '@/components/blocks/otp-verification/types';

interface IMobileStepProps {
  title: ReactNode;
  /** Sends an OTP to the number. Answer the same way whether or not it has an account. */
  onSendOtp: (mobile: string) => TMaybePromise<TIdentityResult>;
  /** The code was sent. */
  onSent: (mobile: string, result: IIdentitySuccess) => void;
  description?: ReactNode;
  submitLabel?: string;
  defaultMobile?: string;
  initialFailure?: IIdentityFailure;
  onLocked?: (lockedUntil: number) => void;
  focusOnMount?: boolean;
  /** A `BackAction`, above the heading. */
  back?: ReactNode;
  /** Other ways forward, under the button. */
  actions?: ReactNode;
}

/** Asks for a mobile number and sends an OTP to it. */
function MobileStep({
  title,
  onSendOtp,
  onSent,
  description,
  submitLabel = 'Send OTP',
  defaultMobile = '',
  initialFailure,
  onLocked,
  focusOnMount,
  back,
  actions,
}: IMobileStepProps) {
  const [mobile, setMobile] = useState(defaultMobile);
  const [error, setError] = useState<string>();

  const isMounted = useIsMounted();

  const handleMobile = (digits: string) => {
    setMobile(digits);
    setError(undefined);
  };
  const handleValidate = () => {
    const problem = checkMobile(mobile);
    setError(problem);
    return problem;
  };
  const handleSubmit = async () => {
    const result = await onSendOtp(mobile);
    // The person may have chosen another way in the meantime. Do not pull them back.
    if (result.ok && isMounted()) onSent(mobile, result);
    return result;
  };

  return (
    <>
      {back}
      <FlowHeader title={title} description={description} focusOnMount={focusOnMount} />
      <IdentityForm
        submitLabel={submitLabel}
        onValidate={handleValidate}
        onSubmit={handleSubmit}
        onLocked={onLocked}
        initialFailure={initialFailure}
        fallbackMessage='We could not send an OTP. Try again.'
        actions={actions}
      >
        <MobileField value={mobile} onValueChange={handleMobile} error={error} />
      </IdentityForm>
    </>
  );
}

export { MobileStep };
