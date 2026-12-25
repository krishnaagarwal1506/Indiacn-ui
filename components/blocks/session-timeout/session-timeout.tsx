'use client';

import { Clock, Lock, TriangleAlert } from 'lucide-react';
import { ComponentType, ReactNode, useState } from 'react';

import { Button } from '@/components/ui/button';
import { InputMessage } from '@/components/ui/input';
import { Modal, ModalContent, ModalDescription, ModalTitle } from '@/components/ui/modal';
import { SessionTimer, useSecondsLeft } from '@/components/ui/session-timer';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 Session Timeout: a 500px box over the blurred page. A 64px badge, a 48px countdown
 * with a bar, and two buttons side by side (stacked on a phone).
 *
 * Departures from 3.4: it is a real modal dialog, so focus stays in it; Escape and a click
 * outside do nothing, because the person has to choose; a failed "Stay signed in" is reported.
 */

const DEFAULT_WARN_BEFORE = 300;

const DEFAULT_URGENT_BEFORE = 60;

type TSessionPhase = 'expiring' | 'soon' | 'ended';

const PHASES: Record<
  TSessionPhase,
  { title: string; ring: string; disc: string; Icon: ComponentType<{ className?: string }> }
> = {
  expiring: {
    title: 'Your session is expiring',
    ring: 'bg-primary-100',
    disc: 'bg-primary text-primary-foreground',
    Icon: Lock,
  },
  soon: {
    title: 'Your session is expiring soon',
    ring: 'bg-warning-100',
    disc: 'bg-warning text-warning-foreground',
    Icon: TriangleAlert,
  },
  ended: {
    title: 'Session ended',
    ring: 'bg-neutral-100',
    disc: 'bg-inverse text-inverse-foreground',
    Icon: Clock,
  },
};

/** Keeps the dialog open: leaving it is a decision, not a stray click. */
const keepOpen = (event: Event) => event.preventDefault();

interface ISessionTimeoutProps {
  /**
   * When the server will end the session, in milliseconds since 1970. Pass the new time after
   * each request that extends it, and the dialog closes.
   */
  deadline: number;
  /** Extends the session. Pass a later `deadline` when the server agrees; throw if it does not. */
  onStay: () => void | Promise<void>;
  /** Signs out now. */
  onSignOut: () => void | Promise<void>;
  /** Where "Sign in to continue" goes. Include the way back to this page. */
  signInHref: string;
  /** Called once when the deadline passes. End the session and clear private data here. */
  onExpire?: () => void;
  /** Seconds before the deadline at which the dialog opens. */
  warnBefore?: number;
  /** Seconds before the deadline at which it turns urgent. */
  urgentBefore?: number;
  expiringDescription?: ReactNode;
  soonDescription?: ReactNode;
  /** Only say that work was saved if it was. */
  endedDescription?: ReactNode;
}

/**
 * Warns that the session is about to end, and says so when it has (UX4G 3.4). Render it once
 * near the root of the signed-in area; it opens and closes from `deadline`.
 */
function SessionTimeout({
  deadline,
  onStay,
  onSignOut,
  signInHref,
  onExpire,
  warnBefore = DEFAULT_WARN_BEFORE,
  urgentBefore = DEFAULT_URGENT_BEFORE,
  expiringDescription = 'You have been inactive for a while. For your security, we will sign you out automatically.',
  soonDescription = 'You will be signed out in less than a minute.',
  endedDescription = 'Sign in again to continue.',
}: ISessionTimeoutProps) {
  const secondsLeft = useSecondsLeft(deadline);
  const [pending, setPending] = useState<'stay' | 'sign-out'>();
  const [error, setError] = useState('');
  const [errorDeadline, setErrorDeadline] = useState(deadline);

  // An error belongs to the session it happened in.
  if (errorDeadline !== deadline) {
    setErrorDeadline(deadline);
    setError('');
  }

  const open = secondsLeft !== null && secondsLeft <= warnBefore;
  const phase: TSessionPhase =
    secondsLeft === 0
      ? 'ended'
      : secondsLeft !== null && secondsLeft <= urgentBefore
        ? 'soon'
        : 'expiring';
  const { title, ring, disc, Icon } = PHASES[phase];
  const descriptions: Record<TSessionPhase, ReactNode> = {
    expiring: expiringDescription,
    soon: soonDescription,
    ended: endedDescription,
  };

  const run = async (name: 'stay' | 'sign-out', action: () => void | Promise<void>) => {
    if (pending) return;
    setPending(name);
    setError('');
    try {
      await action();
    } catch {
      setError(
        name === 'stay'
          ? 'We could not extend your session. Try again.'
          : 'We could not sign you out. Try again.',
      );
    }
    setPending(undefined);
  };
  const handleStay = () => run('stay', onStay);
  const handleSignOut = () => run('sign-out', onSignOut);

  return (
    <Modal open={open}>
      <ModalContent
        backdrop='blur'
        onEscapeKeyDown={keepOpen}
        onInteractOutside={keepOpen}
        className='mobile:p-4 items-center overflow-y-auto p-6 text-center'
      >
        <div
          aria-hidden
          className={cn(
            'mb-6 flex size-16 shrink-0 items-center justify-center rounded-full',
            ring,
          )}
        >
          <div className={cn('flex size-10 items-center justify-center rounded-full', disc)}>
            <Icon className='size-6' />
          </div>
        </div>
        <ModalTitle aria-level={2} className='mb-2'>
          {title}
        </ModalTitle>
        <SessionTimer
          deadline={deadline}
          duration={warnBefore}
          warningAt={urgentBefore}
          onExpire={onExpire}
          className={cn('mb-4', phase === 'ended' && 'sr-only')}
        />
        <ModalDescription className='mb-6 max-w-xs'>{descriptions[phase]}</ModalDescription>
        <div role='alert' className='text-start'>
          {error && phase !== 'ended' && (
            <InputMessage status='error' size='l' className='mt-0 mb-4'>
              {error}
            </InputMessage>
          )}
        </div>
        {phase === 'ended' ? (
          <Button asChild size='l' className='w-full'>
            <a href={signInHref}>Sign in to continue</a>
          </Button>
        ) : (
          <div className='mobile:flex-col flex w-full gap-4 [&>button]:flex-1'>
            <Button
              type='button'
              size='l'
              loading={pending === 'stay'}
              onClick={handleStay}
              className='mobile:flex-none'
            >
              Stay signed in
            </Button>
            <Button
              type='button'
              size='l'
              variant='outline'
              color='neutral'
              loading={pending === 'sign-out'}
              onClick={handleSignOut}
              className='mobile:flex-none'
            >
              Sign out now
            </Button>
          </div>
        )}
      </ModalContent>
    </Modal>
  );
}

export type { ISessionTimeoutProps };
export { SessionTimeout };
