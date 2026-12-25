'use client';

import { ComponentProps, FormEvent, ReactNode, useEffect, useRef, useState } from 'react';

import { FailureAlert } from '@/components/blocks/otp-verification/failure-alert';
import { NETWORK_FAILURE } from '@/components/blocks/otp-verification/utils';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import type {
  IIdentityFailure,
  TIdentityResult,
  TMaybePromise,
} from '@/components/blocks/otp-verification/types';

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

export { IdentityForm };
