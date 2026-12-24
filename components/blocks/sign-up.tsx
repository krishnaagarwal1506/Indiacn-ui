'use client';

import { ArrowRight, Check, CircleCheck, Minus } from 'lucide-react';
import { ChangeEvent, ReactNode, useId, useState } from 'react';

import {
  BackAction,
  type IIdentityFailure,
  type IIdentitySuccess,
  type IIdentitySupport,
  IdentityForm,
  LockedStep,
  maskMobile,
  MobileStep,
  OtpStep,
  PasswordField,
  ResultStep,
  type TIdentityFrameProps,
  type TIdentityResult,
  type TMaybePromise,
  useFlowStep,
} from '@/components/blocks/otp-verification';
import { FlowHeader, FlowShell } from '@/components/blocks/portal-shell';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Link } from '@/components/ui/link';
import { Select } from '@/components/ui/select';
import { Tag } from '@/components/ui/tag';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 Sign Up: mobile number, OTP, profile, password and the created account.
 *
 * Departures from 3.4: the profile shows the number that was just verified, where 3.4 asks for
 * it again; the password rules are listed while it is chosen, as 3.4 does for a reset.
 */

const PASSWORD_RULES = [
  { id: 'length', label: 'At least 8 characters', test: /^.{8,}$/ },
  { id: 'upper', label: 'One capital letter', test: /[A-Z]/ },
  { id: 'number', label: 'One number', test: /\d/ },
  { id: 'special', label: 'One special character, such as @ or #', test: /[^A-Za-z0-9\s]/ },
];

/** The rules a password has to follow, each marked as met or not yet. */
function PasswordRules({ id, password }: { id: string; password: string }) {
  return (
    <ul id={id} aria-label='Password rules' className='m-0 flex list-none flex-col gap-1.5 p-0'>
      {PASSWORD_RULES.map(({ id: ruleId, label, test }) => {
        const met = test.test(password);
        const Icon = met ? Check : Minus;
        return (
          <li
            key={ruleId}
            className={cn(
              'flex items-start gap-2 text-sm',
              met ? 'text-success-text' : 'text-neutral-700',
            )}
          >
            <Icon aria-hidden className='mt-0.5 size-4 shrink-0' />
            <div>
              {label}
              <div className='sr-only'>{met ? ' (done)' : ' (not yet)'}</div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

interface INewPasswordStepProps {
  title: ReactNode;
  submitLabel: string;
  /** Called with a password that follows the rules. The server must check them again. */
  onSubmit: (password: string) => TMaybePromise<TIdentityResult>;
  onDone: (result: IIdentitySuccess) => void;
  description?: ReactNode;
  focusOnMount?: boolean;
  back?: ReactNode;
}

/** Choose a password and type it again. */
function NewPasswordStep({
  title,
  submitLabel,
  onSubmit,
  onDone,
  description,
  focusOnMount,
  back,
}: INewPasswordStepProps) {
  const rulesId = useId();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [errors, setErrors] = useState<{ password?: string; confirmation?: string }>({});

  const handlePassword = (value: string) => {
    setPassword(value);
    setErrors({});
  };
  const handleConfirmation = (value: string) => {
    setConfirmation(value);
    setErrors(({ password: passwordError }) => ({ password: passwordError }));
  };
  const handleValidate = () => {
    const strong = PASSWORD_RULES.every(({ test }) => test.test(password));
    const next = {
      password: strong
        ? undefined
        : password
          ? 'The password does not follow all the rules yet'
          : 'Enter a password',
      confirmation: confirmation === password ? undefined : 'The two passwords are not the same',
    };
    setErrors(next);
    return next.password ?? next.confirmation;
  };
  const handleSubmit = async () => {
    const result = await onSubmit(password);
    if (result.ok) onDone(result);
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
        fallbackMessage='We could not save the password. Try again.'
      >
        <PasswordField
          autoComplete='new-password'
          value={password}
          onValueChange={handlePassword}
          error={errors.password}
          aria-describedby={rulesId}
        />
        <PasswordRules id={rulesId} password={password} />
        <PasswordField
          label='Confirm password'
          autoComplete='new-password'
          value={confirmation}
          onValueChange={handleConfirmation}
          error={errors.confirmation}
        />
      </IdentityForm>
    </>
  );
}

interface ISignUpProfile {
  name: string;
  email: string;
  /** Value of the chosen category, or an empty string when none are offered. */
  category: string;
}

const EMPTY_PROFILE: ISignUpProfile = { name: '', email: '', category: '' };

/** What is wrong with a profile, by field. */
function checkProfile(
  { name, email, category }: ISignUpProfile,
  hasCategories: boolean,
): Partial<ISignUpProfile> {
  return {
    name: name.trim() ? undefined : 'Enter your full name',
    email:
      !email.trim() || /^\S+@\S+\.\S+$/.test(email.trim())
        ? undefined
        : 'Enter an email address like name@example.com',
    category: !hasCategories || category ? undefined : 'Choose a category',
  };
}

interface IProfileStepProps {
  profile: ISignUpProfile;
  onProfileChange: (profile: ISignUpProfile) => void;
  onContinue: () => void;
  mobile: string;
  categories?: { value: string; label: string }[];
  focusOnMount?: boolean;
}

/** Name, email and category. */
function ProfileStep({
  profile,
  onProfileChange,
  onContinue,
  mobile,
  categories,
  focusOnMount,
}: IProfileStepProps) {
  const [errors, setErrors] = useState<Partial<ISignUpProfile>>({});
  const hasCategories = categories !== undefined && categories.length > 0;

  const handleField = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    onProfileChange({ ...profile, [name]: value });
    setErrors(current => ({ ...current, [name]: undefined }));
  };
  const handleValidate = () => {
    const next = checkProfile(profile, hasCategories);
    setErrors(next);
    return next.name ?? next.email ?? next.category;
  };
  const handleSubmit = (): TIdentityResult => {
    onContinue();
    return { ok: true };
  };

  return (
    <>
      <FlowHeader title='Complete your profile' focusOnMount={focusOnMount} />
      <IdentityForm submitLabel='Continue' onValidate={handleValidate} onSubmit={handleSubmit}>
        {mobile && (
          <div className='text-neutral flex items-center gap-2 text-sm'>
            <CircleCheck aria-hidden className='text-success-icon size-5 shrink-0' />
            <div>Mobile number {maskMobile(mobile)} is verified</div>
          </div>
        )}
        <FormField
          label='Full name'
          size='l'
          required
          status={errors.name ? 'error' : 'default'}
          helpText={errors.name}
        >
          <Input
            name='name'
            autoComplete='name'
            placeholder='Enter your full name'
            value={profile.name}
            onChange={handleField}
          />
        </FormField>
        <FormField
          label='Email address'
          size='l'
          optional
          status={errors.email ? 'error' : 'default'}
          helpText={errors.email}
        >
          <Input
            type='email'
            name='email'
            autoComplete='email'
            placeholder='name@example.com'
            value={profile.email}
            onChange={handleField}
          />
        </FormField>
        {hasCategories && (
          <FormField
            label='Category'
            required
            helpText={errors.category}
            status={errors.category ? 'error' : 'default'}
          >
            {control => (
              <Select
                {...control}
                size='l'
                status={errors.category ? 'error' : 'default'}
                name='category'
                placeholder='Choose a category'
                value={profile.category}
                onChange={handleField}
              >
                {categories.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            )}
          </FormField>
        )}
      </IdentityForm>
    </>
  );
}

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

export type { INewPasswordStepProps, ISignUpProfile, ISignUpProps };
export { NewPasswordStep, SignUp };
