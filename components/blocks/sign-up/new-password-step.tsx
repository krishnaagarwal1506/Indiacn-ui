'use client';

import { ReactNode, useId, useState } from 'react';

import { IdentityForm } from '@/components/blocks/otp-verification/identity-form';
import { PasswordField } from '@/components/blocks/otp-verification/password-field';
import { FlowHeader } from '@/components/blocks/portal-shell/flow-shell';
import { PasswordRules } from '@/components/blocks/sign-up/password-rules';
import { PASSWORD_RULES } from '@/components/blocks/sign-up/utils';

import type {
  IIdentitySuccess,
  TIdentityResult,
  TMaybePromise,
} from '@/components/blocks/otp-verification/types';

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

export type { INewPasswordStepProps };
export { NewPasswordStep };
