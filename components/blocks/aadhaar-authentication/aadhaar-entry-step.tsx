'use client';

import { Lock, ScanFace, Smartphone } from 'lucide-react';
import { ReactNode, useId, useState } from 'react';

import { AadhaarField } from '@/components/blocks/aadhaar-authentication/aadhaar-field';
import { ConsentField } from '@/components/blocks/aadhaar-authentication/consent-field';
import { IdentityForm } from '@/components/blocks/otp-verification/identity-form';
import { FlowHeader } from '@/components/blocks/portal-shell/flow-shell';
import { useIsMounted } from '@/components/blocks/portal-shell/use-is-mounted';
import { isValidAadhaar, maskAadhaar } from '@/components/ui/input-aadhaar';
import {
  RadioGroup,
  RadioGroupContent,
  RadioGroupField,
  RadioGroupItem,
  RadioGroupLabel,
} from '@/components/ui/radio-group';
import { Label1 } from '@/components/ui/typography';

import type {
  IAadhaarRequest,
  TAadhaarMethod,
} from '@/components/blocks/aadhaar-authentication/types';
import type {
  IIdentityFailure,
  IIdentitySuccess,
  TIdentityResult,
  TMaybePromise,
} from '@/components/blocks/otp-verification/types';

interface IAadhaarEntryStepProps {
  /** What the person agrees to: who uses the number, and what for. Get it approved for your service. */
  consentText: ReactNode;
  /** Starts the chosen method. Only called with a well-formed number and consent. */
  onSubmit: (request: IAadhaarRequest) => TMaybePromise<TIdentityResult>;
  /** The request was accepted. Gives the masked number, never the full one. */
  onStarted: (maskedAadhaar: string, method: TAadhaarMethod, result: IIdentitySuccess) => void;
  title?: ReactNode;
  description?: ReactNode;
  /** Offer face authentication beside OTP. */
  faceEnabled?: boolean;
  /** Short line under the button about how the number is protected. Only say what is true. */
  securityNote?: ReactNode;
  initialFailure?: IIdentityFailure;
  onLocked?: (lockedUntil: number) => void;
  focusOnMount?: boolean;
  back?: ReactNode;
  actions?: ReactNode;
}

/** Asks for an Aadhaar number, consent and, if there is a choice, the way to verify. */
function AadhaarEntryStep({
  consentText,
  onSubmit,
  onStarted,
  title = 'Sign in with Aadhaar',
  description = 'Enter your 12-digit Aadhaar number',
  faceEnabled = false,
  securityNote,
  initialFailure,
  onLocked,
  focusOnMount,
  back,
  actions,
}: IAadhaarEntryStepProps) {
  const methodLabelId = useId();
  const [aadhaar, setAadhaar] = useState('');
  const [consent, setConsent] = useState(false);
  const [method, setMethod] = useState<TAadhaarMethod>('otp');
  const [errors, setErrors] = useState<{ aadhaar?: string; consent?: string }>({});

  const isMounted = useIsMounted();

  const handleAadhaar = (digits: string) => {
    setAadhaar(digits);
    setErrors(({ consent: consentError }) => ({ consent: consentError }));
  };
  const handleConsent = (checked: boolean) => {
    setConsent(checked);
    setErrors(({ aadhaar: aadhaarError }) => ({ aadhaar: aadhaarError }));
  };
  const handleMethod = (value: string) => setMethod(value === 'face' ? 'face' : 'otp');

  const handleValidate = () => {
    const next = {
      aadhaar: isValidAadhaar(aadhaar)
        ? undefined
        : aadhaar
          ? 'Check the number. An Aadhaar number has 12 digits.'
          : 'Enter your Aadhaar number',
      consent: consent ? undefined : 'Tick the box to agree before you continue',
    };
    setErrors(next);
    return next.aadhaar ?? next.consent;
  };
  const handleSubmit = async () => {
    const result = await onSubmit({ aadhaar, method });
    // The person may have chosen another way in the meantime. Do not pull them back.
    if (result.ok && isMounted()) onStarted(maskAadhaar(aadhaar), method, result);
    return result;
  };

  return (
    <>
      {back}
      <FlowHeader title={title} description={description} focusOnMount={focusOnMount} />
      <IdentityForm
        submitLabel={method === 'face' ? 'Continue' : 'Send OTP'}
        onValidate={handleValidate}
        onSubmit={handleSubmit}
        onLocked={onLocked}
        initialFailure={initialFailure}
        fallbackMessage='We could not start the verification. Try again.'
        actions={
          <>
            {actions}
            {securityNote && (
              <div className='flex items-start justify-center gap-1.5 text-sm text-neutral-700'>
                <Lock aria-hidden className='mt-0.5 size-4 shrink-0' />
                {securityNote}
              </div>
            )}
          </>
        }
      >
        <AadhaarField value={aadhaar} onValueChange={handleAadhaar} error={errors.aadhaar} />
        {faceEnabled && (
          <div className='flex flex-col gap-2'>
            <Label1 id={methodLabelId} className='text-neutral text-sm'>
              How do you want to verify?
            </Label1>
            <RadioGroup
              aria-labelledby={methodLabelId}
              orientation='horizontal'
              value={method}
              onValueChange={handleMethod}
              className='gap-x-6 gap-y-1'
            >
              <RadioGroupField className='mobile:min-h-11 w-auto'>
                <RadioGroupItem value='otp' />
                <RadioGroupContent>
                  <RadioGroupLabel icon={<Smartphone />}>Send OTP</RadioGroupLabel>
                </RadioGroupContent>
              </RadioGroupField>
              <RadioGroupField className='mobile:min-h-11 w-auto'>
                <RadioGroupItem value='face' />
                <RadioGroupContent>
                  <RadioGroupLabel icon={<ScanFace />}>Face authentication</RadioGroupLabel>
                </RadioGroupContent>
              </RadioGroupField>
            </RadioGroup>
          </div>
        )}
        <ConsentField checked={consent} onCheckedChange={handleConsent} error={errors.consent}>
          {consentText}
        </ConsentField>
      </IdentityForm>
    </>
  );
}

export type { IAadhaarEntryStepProps };
export { AadhaarEntryStep };
