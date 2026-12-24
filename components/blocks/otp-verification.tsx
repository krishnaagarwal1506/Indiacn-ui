'use client';

import { ArrowLeft, ArrowRight, Eye, EyeOff, Phone } from 'lucide-react';
import {
  ComponentProps,
  FormEvent,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  FlowHeader,
  FlowShell,
  type IFlowShellProps,
  type TFlowTone,
} from '@/components/blocks/portal-shell';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input, InputActionButton } from '@/components/ui/input';
import { InputOTP, InputOTPCountdown } from '@/components/ui/input-otp';
import { Link } from '@/components/ui/link';
import { SessionCountdown, SessionTimer } from '@/components/ui/session-timer';
import { Body2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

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
const MOBILE_LENGTH = 10;
const VISIBLE_MOBILE_DIGITS = 5;
const RETRY_HELP = 'Enter the OTP again';
const NETWORK_FAILURE: IIdentityFailure = {
  ok: false,
  message: 'We could not complete the request. Check your connection and try again.',
};

/** What a callback returns when the server refused. */
interface IIdentityFailure {
  ok: false;
  /** Shown as it is. Do not say whether an account exists. */
  message?: string;
  /** Attempts left before a lockout. */
  attemptsLeft?: number;
  /** Attempts allowed in total. With `attemptsLeft` it shows "Attempt 2 of 3". */
  maxAttempts?: number;
  /** Length of the lockout that follows the last attempt. */
  lockMinutes?: number;
  /** Set when the person is locked out now: when it ends, in milliseconds since 1970. */
  lockedUntil?: number;
}

/** What a callback returns when the server accepted. */
interface IIdentitySuccess {
  ok: true;
  /** Transaction or reference number to show on the success screen. */
  reference?: string;
  /** After a code was sent: seconds before another can be asked for. */
  resendSeconds?: number;
}

type TIdentityResult = IIdentitySuccess | IIdentityFailure;
type TMaybePromise<T> = T | Promise<T>;

/** Page frame props that every identity block passes to `FlowShell`. */
type TIdentityFrameProps = Pick<IFlowShellProps, 'layout' | 'aside' | 'header' | 'footer'>;

interface IIdentitySupport {
  /** Such as "Call 1800-XXX-XXXX". */
  label: string;
  href: string;
}

/** Hides the end of a mobile number: `+91 98765 XXXXX`. */
function maskMobile(mobile: string): string {
  return `+91 ${mobile.slice(0, VISIBLE_MOBILE_DIGITS)} XXXXX`;
}

/** The 10 digits of a typed or pasted number, without `+91` or a leading 0. */
function toMobileDigits(text: string): string {
  const digits = text.replace(/\D/g, '');
  const local = digits.length > MOBILE_LENGTH ? digits.replace(/^(0|91)/, '') : digits;
  return local.slice(0, MOBILE_LENGTH);
}

/**
 * The step a flow is on. `moved` is false until the first change, so the page does not take
 * focus when it loads but each later step does.
 */
function useFlowStep<TStep extends string>(initialStep: TStep) {
  const [{ step, moved }, setState] = useState({ step: initialStep, moved: false });
  const goTo = useCallback((next: TStep) => setState({ step: next, moved: true }), []);
  return { step, moved, goTo };
}

/** What the attempts left mean for the person. */
function describeAttempts({ attemptsLeft, lockMinutes }: IIdentityFailure): string | undefined {
  if (attemptsLeft === undefined) return undefined;
  const lockout = lockMinutes ? `a ${lockMinutes}-minute lockout` : 'a lockout';
  if (attemptsLeft <= 1) return `This is your last attempt before ${lockout}.`;
  return `${attemptsLeft} attempts left before ${lockout}.`;
}

/** `Attempt 2 of 3`, when the server sent both numbers. */
function describeAttemptNumber({
  attemptsLeft,
  maxAttempts,
}: IIdentityFailure): string | undefined {
  if (attemptsLeft === undefined || maxAttempts === undefined) return undefined;
  return `Attempt ${maxAttempts - attemptsLeft} of ${maxAttempts}`;
}

/** Which attempt this was and what is left, or an empty string when the server did not say. */
function describeFailure(failure: IIdentityFailure): string {
  return [describeAttemptNumber(failure), describeAttempts(failure)].filter(Boolean).join('. ');
}

interface IFailureAlertProps {
  failure: IIdentityFailure;
  fallback?: string;
}

/** Why the server refused, and what is left. Announced when it appears. */
function FailureAlert({
  failure,
  fallback = 'Something is not right. Check your details and try again.',
}: IFailureAlertProps) {
  const detail = describeFailure(failure);

  return (
    <Alert status='error' live='assertive'>
      <AlertTitle>{failure.message ?? fallback}</AlertTitle>
      {detail && <AlertDescription className='text-sm'>{detail}</AlertDescription>}
    </Alert>
  );
}

interface IIdentityFormProps extends Omit<ComponentProps<'form'>, 'onSubmit'> {
  submitLabel: string;
  /** Sends the values. Move to the next step yourself when it is accepted. */
  onSubmit: () => TMaybePromise<TIdentityResult>;
  /** Checks the fields and marks the wrong ones. Returns the first problem, or nothing. */
  onValidate?: () => string | undefined;
  /** The server locked the person out. */
  onLocked?: (lockedUntil: number) => void;
  initialFailure?: IIdentityFailure;
  /** Message for a refusal that has none. */
  fallbackMessage?: string;
  /** Other buttons and links, under the submit button. */
  actions?: ReactNode;
}

/**
 * Form of one identity step: one submit at a time, focus on the first wrong field, and the
 * server's refusal above the button.
 */
function IdentityForm({
  className,
  submitLabel,
  onSubmit,
  onValidate,
  onLocked,
  initialFailure,
  fallbackMessage,
  actions,
  children,
  ...props
}: IIdentityFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState(initialFailure);
  const [problem, setProblem] = useState('');
  const [failedTries, setFailedTries] = useState(0);

  // After the wrong field is marked, so it is announced with its message.
  useEffect(() => {
    if (failedTries === 0) return;
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [failedTries]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;

    const nextProblem = onValidate?.() ?? '';
    setProblem(nextProblem);
    setFailure(undefined);
    if (nextProblem) {
      setFailedTries(tries => tries + 1);
      return;
    }

    setPending(true);
    let result: TIdentityResult;
    try {
      result = await onSubmit();
    } catch {
      result = NETWORK_FAILURE;
    }
    setPending(false);
    if (result.ok) return;
    if (result.lockedUntil !== undefined && onLocked) {
      onLocked(result.lockedUntil);
      return;
    }
    setFailure(result);
    setFailedTries(tries => tries + 1);
  };

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      className={cn('flex flex-col gap-4', className)}
      {...props}
    >
      {children}
      {failure && <FailureAlert failure={failure} fallback={fallbackMessage} />}
      <div role='alert' className='sr-only'>
        {problem}
      </div>
      <div className='flex flex-col gap-3 pt-2'>
        <Button type='submit' size='l' className='w-full' loading={pending}>
          {submitLabel}
        </Button>
        {actions}
      </div>
    </form>
  );
}

interface IBackActionProps {
  children?: ReactNode;
  onClick?: () => void;
  /** Goes to another page instead. */
  href?: string;
}

/** Back button (or link, with `href`) above the heading of a step. */
function BackAction({ children = 'Back', onClick, href }: IBackActionProps) {
  if (href !== undefined) {
    return (
      <Link
        href={href}
        size='s'
        prefixIcon={<ArrowLeft aria-hidden />}
        className='mobile:min-h-11 -mb-2'
      >
        {children}
      </Link>
    );
  }
  return (
    <Button
      type='button'
      variant='text'
      size='s'
      onClick={onClick}
      prefixIcon={<ArrowLeft aria-hidden className='size-4' />}
      className='mobile:min-h-11 -mb-2 -ml-3 self-start'
    >
      {children}
    </Button>
  );
}

interface IMobileFieldProps {
  value: string;
  onValueChange: (digits: string) => void;
  error?: string;
}

/** Indian mobile number. Takes `+91`, spaces and a leading 0, and gives back 10 digits. */
function MobileField({ value, onValueChange, error }: IMobileFieldProps) {
  const handleChange = (event: FormEvent<HTMLInputElement>) =>
    onValueChange(toMobileDigits(event.currentTarget.value));

  return (
    <FormField
      label='Mobile number'
      size='l'
      required
      status={error ? 'error' : 'default'}
      helpText={error}
    >
      <Input
        type='tel'
        inputMode='numeric'
        autoComplete='tel-national'
        placeholder='Enter mobile number'
        prefixIcon={<div className='shrink-0 text-neutral-700'>+91</div>}
        value={value}
        onChange={handleChange}
      />
    </FormField>
  );
}

/** What is wrong with a mobile number, or nothing. */
function checkMobile(mobile: string): string | undefined {
  if (!mobile) return 'Enter your mobile number';
  return /^[6-9]\d{9}$/.test(mobile) ? undefined : 'Enter a 10-digit mobile number';
}

interface IPasswordFieldProps {
  value: string;
  onValueChange: (value: string) => void;
  /** `new-password` when it is being chosen, so a password manager offers one. */
  autoComplete: 'current-password' | 'new-password';
  label?: string;
  error?: string;
  /** Id of more guidance, such as a list of rules. */
  'aria-describedby'?: string;
}

/** Password with a show or hide button. */
function PasswordField({
  value,
  onValueChange,
  autoComplete,
  label = 'Password',
  error,
  'aria-describedby': describedBy,
}: IPasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const toggleVisible = () => setVisible(shown => !shown);
  const handleChange = (event: FormEvent<HTMLInputElement>) =>
    onValueChange(event.currentTarget.value);

  return (
    <FormField
      label={label}
      size='l'
      required
      status={error ? 'error' : 'default'}
      helpText={error}
    >
      <Input
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        autoCapitalize='none'
        spellCheck={false}
        aria-describedby={describedBy}
        value={value}
        onChange={handleChange}
        suffix={
          <InputActionButton
            aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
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
    if (result.ok) onSent(mobile, result);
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

interface ILockedStepProps {
  /** When the lockout ends, in milliseconds since 1970. Comes from the server. */
  lockedUntil: number;
  /** Called once when it ends. The server still decides if the next attempt is allowed. */
  onUnlock?: () => void;
  title?: string;
  description?: ReactNode;
  /** `code` shows the disabled OTP field, `timer` a large countdown. */
  display?: 'code' | 'timer';
  support?: IIdentitySupport;
  focusOnMount?: boolean;
  back?: ReactNode;
}

/** Too many attempts: how long to wait, and who can help. */
function LockedStep({
  lockedUntil,
  onUnlock,
  title = 'Too many incorrect attempts',
  description = 'You cannot try again yet. Wait for the countdown to finish.',
  display = 'code',
  support,
  focusOnMount,
  back,
}: ILockedStepProps) {
  return (
    <>
      {back}
      <FlowHeader
        tone='locked'
        title={title}
        description={description}
        focusOnMount={focusOnMount}
      />
      {display === 'code' ? (
        <InputOTP
          locked
          aria-label='OTP'
          containerClassName='w-full'
          helpText='Locked'
          action={
            <div className='text-neutral'>
              Try again in{' '}
              <SessionCountdown
                deadline={lockedUntil}
                onExpire={onUnlock}
                className='font-semibold'
              />
            </div>
          }
        />
      ) : (
        <div className='bg-error-50 flex flex-col items-center gap-2 rounded-lg p-4'>
          <Body2 className='text-neutral'>Try again in</Body2>
          <SessionTimer deadline={lockedUntil} warningAt={0} onExpire={onUnlock} />
        </div>
      )}
      {support && (
        <div className='text-neutral flex flex-wrap items-center justify-center gap-x-2 text-sm'>
          Need help?
          <Link href={support.href} size='s' className='mobile:min-h-11'>
            {support.label}
          </Link>
        </div>
      )}
    </>
  );
}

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
        initialFailure={initialFailure}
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

interface IResultStepProps {
  title: string;
  description?: ReactNode;
  tone?: TFlowTone;
  /** Where to go next. A redirect alone leaves people stuck when it fails. */
  continueHref?: string;
  continueLabel?: string;
  focusOnMount?: boolean;
  children?: ReactNode;
}

/** End of a flow: a badge, what happened and the way on. */
function ResultStep({
  title,
  description,
  tone = 'success',
  continueHref,
  continueLabel = 'Continue',
  focusOnMount,
  children,
}: IResultStepProps) {
  return (
    <>
      <FlowHeader tone={tone} title={title} description={description} focusOnMount={focusOnMount} />
      {children}
      {continueHref !== undefined && (
        <Button asChild size='l' className='w-full' suffixIcon={<ArrowRight aria-hidden />}>
          <a href={continueHref}>{continueLabel}</a>
        </Button>
      )}
    </>
  );
}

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

export type {
  IIdentityFailure,
  IIdentitySuccess,
  IIdentitySupport,
  ILockedStepProps,
  IOtpStepProps,
  IOtpVerificationProps,
  TIdentityFrameProps,
  TIdentityResult,
  TMaybePromise,
};
export {
  BackAction,
  describeFailure,
  IdentityForm,
  LockedStep,
  maskMobile,
  MobileStep,
  OtpStep,
  OtpVerification,
  PasswordField,
  ResultStep,
  useFlowStep,
};
