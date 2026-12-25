import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

import type { IIdentityFailure } from '@/components/blocks/otp-verification/types';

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

export { FailureAlert, describeFailure };
