'use client';

import { useCallback, useState } from 'react';

import {
  InputOTP,
  InputOTPCountdown,
  InputOTPResend,
  type TInputOTPStatus,
} from '@/components/ui/input-otp';

export function InputOTPDefault() {
  return (
    <InputOTP
      label='Enter OTP'
      helpText="Didn't receive OTP?"
      action={<InputOTPResend seconds={17} />}
    />
  );
}

export function InputOTPLength() {
  return <InputOTP label='Enter 4-digit PIN' length={4} defaultValue='12' autoComplete='off' />;
}

export function InputOTPVerify() {
  const [status, setStatus] = useState<TInputOTPStatus>('default');
  const handleChange = useCallback(() => setStatus('default'), []);
  const handleComplete = useCallback(
    (code: string) => setStatus(code === '123456' ? 'success' : 'error'),
    [],
  );
  const messages = {
    default: 'Try 123456, or any other code.',
    success: 'Verification successful',
    error: 'That code is not right. Try again.',
  };

  return (
    <InputOTP
      label='Enter OTP'
      status={status}
      helpText={messages[status]}
      onValueChange={handleChange}
      onComplete={handleComplete}
    />
  );
}

export function InputOTPStates() {
  return (
    <div className='flex flex-col items-start gap-8'>
      <InputOTP
        label='Success'
        defaultValue='555555'
        status='success'
        helpText='Verification successful'
      />
      <InputOTP
        label='Error'
        defaultValue='555555'
        status='error'
        helpText='Attempt 2 of 3'
        action={<InputOTPResend seconds={17} />}
      />
      <InputOTP
        label='Locked'
        helpText={<InputOTPCountdown prefix='Locked for' seconds={1723} />}
        locked
      />
    </div>
  );
}
