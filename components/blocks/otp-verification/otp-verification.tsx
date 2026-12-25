'use client';

import { ReactNode } from 'react';

import { BackAction } from '@/components/blocks/otp-verification/back-action';
import { type IOtpStepProps, OtpStep } from '@/components/blocks/otp-verification/otp-step';
import { ResultStep } from '@/components/blocks/otp-verification/result-step';
import { useFlowStep } from '@/components/blocks/otp-verification/use-flow-step';
import { FlowShell, type IFlowShellProps } from '@/components/blocks/portal-shell/flow-shell';

import type { IIdentitySuccess } from '@/components/blocks/otp-verification/types';

/** Page frame props that every identity block passes to `FlowShell`. */
type TIdentityFrameProps = Pick<IFlowShellProps, 'layout' | 'aside' | 'header' | 'footer'>;

interface IOtpVerificationProps
  extends Omit<IOtpStepProps, 'back' | 'focusOnMount' | 'onVerified'>,
    TIdentityFrameProps {
  /** The code was accepted. Start your redirect here. */
  onVerified?: (result: IIdentitySuccess) => void;
  /** Shows a back button. */
  onBack?: () => void;
  backLabel?: string;
  successTitle?: string;
  successDescription?: ReactNode;
  /** Where the button on the success screen goes. */
  continueHref?: string;
  initialStep?: 'enter' | 'success';
}

/** OTP verification page (UX4G 3.4), from entering the code to success or a lockout. */
function OtpVerification({
  layout,
  aside,
  header,
  footer,
  onVerified,
  onBack,
  backLabel,
  successTitle = 'Verified',
  successDescription = 'Your verification was successful.',
  continueHref,
  initialStep = 'enter',
  ...step
}: IOtpVerificationProps) {
  const { step: current, moved, goTo } = useFlowStep(initialStep);
  const handleVerified = (result: IIdentitySuccess) => {
    goTo('success');
    onVerified?.(result);
  };

  return (
    <FlowShell layout={layout} aside={aside} header={header} footer={footer}>
      {current === 'success' ? (
        <ResultStep
          title={successTitle}
          description={successDescription}
          continueHref={continueHref}
          focusOnMount={moved}
        />
      ) : (
        <OtpStep
          {...step}
          onVerified={handleVerified}
          back={onBack && <BackAction onClick={onBack}>{backLabel}</BackAction>}
        />
      )}
    </FlowShell>
  );
}

export type { IOtpVerificationProps, TIdentityFrameProps };
export { OtpVerification };
