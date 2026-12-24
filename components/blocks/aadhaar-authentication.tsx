'use client';

import { Eye, EyeOff, Headset, Lock, ScanFace, Smartphone } from 'lucide-react';
import { ReactNode, useId, useState } from 'react';

import {
  BackAction,
  describeFailure,
  type IIdentityFailure,
  type IIdentitySuccess,
  type IIdentitySupport,
  IdentityForm,
  LockedStep,
  OtpStep,
  ResultStep,
  type TIdentityFrameProps,
  type TIdentityResult,
  type TMaybePromise,
  useFlowStep,
} from '@/components/blocks/otp-verification';
import { FlowActions, FlowHeader, FlowShell } from '@/components/blocks/portal-shell';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { BiometricCapture, type IBiometricCaptureProps } from '@/components/ui/biometric-capture';
import { Button } from '@/components/ui/button';
import {
  Checkbox,
  CheckboxContent,
  CheckboxDescription,
  CheckboxField,
  CheckboxLabel,
} from '@/components/ui/checkbox';
import { FormField } from '@/components/ui/form-field';
import { InputActionButton } from '@/components/ui/input';
import { InputAadhaar, isValidAadhaar, maskAadhaar } from '@/components/ui/input-aadhaar';
import {
  RadioGroup,
  RadioGroupContent,
  RadioGroupField,
  RadioGroupItem,
  RadioGroupLabel,
} from '@/components/ui/radio-group';
import { Body2, Label1, Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 Aadhaar Authentication Gate: consent and entry, OTP, face, success, failure, lockout
 * and the operator-assisted (VLE) mode.
 *
 * Departures from 3.4:
 * - Consent is asked for with the number, before anything is sent. 3.4 asks for it only in the
 *   operator mode, although its own accessibility notes require it everywhere.
 * - The number is readable while it is typed and hidden once the field loses focus. 3.4 hides
 *   it all the time, which makes 12 digits hard to check.
 * - Nothing here makes a claim about storage, encryption or UIDAI. You pass that text in.
 */

type TAadhaarMethod = 'otp' | 'face';

interface IAadhaarRequest {
  /** 12 digits. Send it over HTTPS and do not log or keep it. */
  aadhaar: string;
  method: TAadhaarMethod;
}

interface IAadhaarFieldProps {
  value: string;
  onValueChange: (digits: string) => void;
  error?: string;
}

/** Aadhaar number, hidden while the field is not in use unless the person asks to see it. */
function AadhaarField({ value, onValueChange, error }: IAadhaarFieldProps) {
  const [visible, setVisible] = useState(false);
  const toggleVisible = () => setVisible(shown => !shown);

  return (
    <FormField
      label='Aadhaar number'
      size='l'
      required
      status={error ? 'error' : 'default'}
      helpText={error}
    >
      <InputAadhaar
        value={value}
        onValueChange={onValueChange}
        className={cn(!visible && 'not-focus:[-webkit-text-security:disc]')}
        suffix={
          <InputActionButton
            aria-label={visible ? 'Hide Aadhaar number' : 'Show Aadhaar number'}
            onClick={toggleVisible}
            className='mobile:-mr-3 mobile:size-11'
          >
            {visible ? <Eye aria-hidden /> : <EyeOff aria-hidden />}
          </InputActionButton>
        }
      />
    </FormField>
  );
}

interface IConsentFieldProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  children: ReactNode;
  error?: string;
}

/** Consent checkbox. Never ticked in advance. */
function ConsentField({ checked, onCheckedChange, children, error }: IConsentFieldProps) {
  const handleChange = (next: boolean | 'indeterminate') => onCheckedChange(next === true);

  return (
    <CheckboxField error={Boolean(error)} className='mobile:min-h-11'>
      <Checkbox checked={checked} onCheckedChange={handleChange} />
      <CheckboxContent>
        <CheckboxLabel required className='inline font-normal'>
          {children}{' '}
        </CheckboxLabel>
        {error && <CheckboxDescription status='error'>{error}</CheckboxDescription>}
      </CheckboxContent>
    </CheckboxField>
  );
}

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
    if (result.ok) onStarted(maskAadhaar(aadhaar), method, result);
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

interface IAadhaarOperator {
  name: string;
  /** Operator number, such as `VLE-MH-2024-00387`. */
  id: string;
  /** Such as who certified the operator. */
  note?: string;
}

interface IOperatorStepProps {
  operator: IAadhaarOperator;
  consentText: ReactNode;
  onProceed: () => void;
  onCancel?: () => void;
  focusOnMount?: boolean;
}

/** Operator-assisted mode: who is helping, and the citizen's consent to that. */
function OperatorStep({
  operator,
  consentText,
  onProceed,
  onCancel,
  focusOnMount,
}: IOperatorStepProps) {
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string>();
  const handleConsent = (checked: boolean) => {
    setConsent(checked);
    setError(undefined);
  };
  const handleValidate = () => {
    const problem = consent ? undefined : 'The citizen must agree before you continue';
    setError(problem);
    return problem;
  };
  const handleSubmit = (): TIdentityResult => {
    onProceed();
    return { ok: true };
  };

  return (
    <>
      <FlowHeader
        title='Operator-assisted authentication'
        description='A VLE operator will carry out this Aadhaar verification for you, with your consent.'
        focusOnMount={focusOnMount}
      />
      <div className='flex items-center gap-3 rounded-lg border border-neutral-200 p-4'>
        <Headset aria-hidden className='text-primary size-6 shrink-0' />
        <div className='flex min-w-0 flex-col gap-1 break-words'>
          <Label2 className='tracking-normal text-neutral-700'>VLE operator</Label2>
          <Label1 className='text-neutral font-semibold'>{operator.name}</Label1>
          <Body2 className='m-0 text-neutral-700'>
            ID: {operator.id}
            {operator.note && ` · ${operator.note}`}
          </Body2>
        </div>
      </div>
      <IdentityForm
        submitLabel='Continue with consent'
        onValidate={handleValidate}
        onSubmit={handleSubmit}
        actions={
          onCancel && (
            <Button type='button' variant='outline' size='l' className='w-full' onClick={onCancel}>
              Cancel
            </Button>
          )
        }
      >
        <ConsentField checked={consent} onCheckedChange={handleConsent} error={error}>
          {consentText}
        </ConsentField>
      </IdentityForm>
    </>
  );
}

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

export type {
  IAadhaarAuthenticationProps,
  IAadhaarEntryStepProps,
  IAadhaarOperator,
  IAadhaarRequest,
  TAadhaarMethod,
};
export { AadhaarAuthentication, AadhaarEntryStep };
