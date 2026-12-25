'use client';

import { ReactNode, useState } from 'react';

import { IdentityForm } from '@/components/blocks/otp-verification/identity-form';
import { PasswordField } from '@/components/blocks/otp-verification/password-field';
import { FlowHeader } from '@/components/blocks/portal-shell/flow-shell';
import { TITLE } from '@/components/blocks/sign-in/utils';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Link } from '@/components/ui/link';

import type {
  IIdentityFailure,
  IIdentitySuccess,
  TIdentityResult,
  TMaybePromise,
} from '@/components/blocks/otp-verification/types';
import type { ISignInCredentials } from '@/components/blocks/sign-in/types';

interface IPasswordStepProps {
  onSubmit: (credentials: ISignInCredentials) => TMaybePromise<TIdentityResult>;
  onSignedIn: (result: IIdentitySuccess) => void;
  onLocked: (lockedUntil: number) => void;
  description?: ReactNode;
  forgotPasswordHref?: string;
  initialFailure?: IIdentityFailure;
  focusOnMount?: boolean;
  actions?: ReactNode;
}

/** Username and password. */
function PasswordStep({
  onSubmit,
  onSignedIn,
  onLocked,
  description,
  forgotPasswordHref,
  initialFailure,
  focusOnMount,
  actions,
}: IPasswordStepProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ username?: string; password?: string }>({});

  const handleUsername = (event: React.ChangeEvent<HTMLInputElement>) => {
    setUsername(event.target.value);
    setErrors(({ password: passwordError }) => ({ password: passwordError }));
  };
  const handlePassword = (value: string) => {
    setPassword(value);
    setErrors(({ username: usernameError }) => ({ username: usernameError }));
  };
  const handleValidate = () => {
    const next = {
      username: username.trim() ? undefined : 'Enter your username',
      password: password ? undefined : 'Enter your password',
    };
    setErrors(next);
    return next.username ?? next.password;
  };
  const handleSubmit = async () => {
    const result = await onSubmit({ username: username.trim(), password });
    if (result.ok) onSignedIn(result);
    return result;
  };

  return (
    <>
      <FlowHeader title={TITLE} description={description} focusOnMount={focusOnMount} />
      <IdentityForm
        submitLabel='Sign in'
        onValidate={handleValidate}
        onSubmit={handleSubmit}
        onLocked={onLocked}
        initialFailure={initialFailure}
        fallbackMessage='The username or password is not correct.'
        actions={actions}
      >
        <FormField
          label='Username'
          size='l'
          required
          status={errors.username ? 'error' : 'default'}
          helpText={errors.username}
        >
          <Input
            autoComplete='username'
            autoCapitalize='none'
            spellCheck={false}
            value={username}
            onChange={handleUsername}
          />
        </FormField>
        <PasswordField
          autoComplete='current-password'
          value={password}
          onValueChange={handlePassword}
          error={errors.password}
        />
        {forgotPasswordHref !== undefined && (
          <Link href={forgotPasswordHref} size='s' className='mobile:min-h-11 self-end'>
            Forgot password?
          </Link>
        )}
      </IdentityForm>
    </>
  );
}

export { PasswordStep };
