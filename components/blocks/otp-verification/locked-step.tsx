'use client';

import { ReactNode } from 'react';

import { FlowHeader } from '@/components/blocks/portal-shell/flow-shell';
import { InputOTP } from '@/components/ui/input-otp';
import { Link } from '@/components/ui/link';
import { SessionCountdown, SessionTimer } from '@/components/ui/session-timer';
import { Body2 } from '@/components/ui/typography';

import type { IIdentitySupport } from '@/components/blocks/otp-verification/types';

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

export type { ILockedStepProps };
export { LockedStep };
