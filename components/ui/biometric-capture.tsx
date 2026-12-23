'use client';

import { Check, ShieldCheck, Video, X } from 'lucide-react';
import { ComponentProps, FocusEvent, ReactNode, useLayoutEffect, useRef } from 'react';

import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Body1, Body2, Body3, Label1, Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G biometric capture (ux4g.gov.in; it has no 3.4 web stylesheet, so these
 * are the values of the reference on that page). Consent: 320px card, 12px
 * radius, 28px 20px padding, 80px tinted icon tile, stacked 48px buttons.
 * Device check: 8px radius bordered card. Capture: a dark 16px-radius panel with
 * a 130 by 168px oval whose border is dashed while aligning, solid primary once
 * a face is found, and green or red with a 34px mark for the result.
 *
 * Departures:
 * - Presentational only. The app owns the camera, liveness checks and any UIDAI
 *   call, and moves `stage`; nothing here advances by itself or reports success.
 * - No default consent, storage or lockout wording. Those are statements about
 *   your service, so you pass them in.
 * - The result buttons sit on the light message card instead of the dark panel,
 *   where UX4G's outline button would need its own colours to pass AA.
 * - The status changes are announced, and focus moves to the component when the
 *   button that had it goes away.
 */

type TBiometricCaptureStage =
  | 'consent'
  | 'camera-permission'
  | 'device-check'
  | 'aligning'
  | 'face-detected'
  | 'liveness-check'
  | 'processing'
  | 'success'
  | 'failure'
  | 'failure-final';

interface IBiometricCheck {
  id: string;
  label: string;
  /** `pending` while testing. Every check must be `ready` before capture can start. */
  status: 'pending' | 'ready' | 'failed';
}

interface IBiometricCaptureLabels {
  allow: string;
  decline: string;
  deviceCheck: string;
  start: string;
  allReady: string;
  checkReady: string;
  checkPending: string;
  checkFailed: string;
  continue: string;
  retry: string;
  fallback: string;
}

const DEFAULT_LABELS: IBiometricCaptureLabels = {
  allow: 'Allow and verify',
  decline: 'Decline and use another method',
  deviceCheck: 'Device check',
  start: 'Start face verification',
  allReady: 'All systems ready',
  checkReady: 'Ready',
  checkPending: 'Checking',
  checkFailed: 'Not ready',
  continue: 'Continue',
  retry: 'Try again',
  fallback: 'Use another method',
};

/** Fallback text per stage, used when `message` is not set. */
const DEFAULT_MESSAGES: Record<TBiometricCaptureStage, string> = {
  consent: 'Identity verification',
  'camera-permission': 'Allow camera access to continue',
  'device-check': 'Checking your device',
  aligning: 'Position your face in the oval',
  'face-detected': 'Hold still',
  'liveness-check': 'Please blink now',
  processing: 'Verifying. Do not move',
  success: 'Identity verified',
  failure: 'Verification failed',
  'failure-final': 'Verification failed',
};

const OVAL_BORDERS: Partial<Record<TBiometricCaptureStage, string>> = {
  aligning: 'border-2 border-dashed border-primary-300 dark:border-primary-600',
  success: 'border-[2.5px] border-success',
  failure: 'border-[2.5px] border-error',
  'failure-final': 'border-[2.5px] border-error',
};

const ACTIVE_OVAL = 'border-[2.5px] border-primary-400 dark:border-primary-500';

interface IBiometricCaptureProps extends Omit<ComponentProps<'section'>, 'children'> {
  /** The step to show. Your app sets it from real camera and verification results. */
  stage: TBiometricCaptureStage;
  /** Main text of the stage. Say what the person should do, or what happened. */
  message?: ReactNode;
  /**
   * Supporting text. In `consent`, say what is captured, what it is matched
   * against and what is stored. In a failure, say which attempt this was.
   */
  description?: ReactNode;
  /** Consequence shown with a failure, such as the attempts left before a lockout. */
  notice?: ReactNode;
  /** Your live `<video>` element, shown in the oval. */
  video?: ReactNode;
  /** Results of your device tests, for `device-check`. */
  checks?: IBiometricCheck[];
  labels?: Partial<IBiometricCaptureLabels>;
  onAllow?: () => void;
  /** Shows the decline button in `consent`. Aadhaar face matching needs an alternative. */
  onDecline?: () => void;
  onStart?: () => void;
  onContinue?: () => void;
  /** Shows the retry button after a failure. */
  onRetry?: () => void;
  /** Shows the other-method button after a failure. */
  onFallback?: () => void;
}

/** Status text and icon of one device check. */
function CheckStatus({
  status,
  labels,
}: {
  status: IBiometricCheck['status'];
  labels: IBiometricCaptureLabels;
}) {
  if (status === 'pending') {
    return <Label2 className='text-neutral-600'>{labels.checkPending}</Label2>;
  }

  const ready = status === 'ready';
  const Icon = ready ? Check : X;

  return (
    <Label2
      className={cn(
        'flex items-center gap-1 tracking-normal',
        ready ? 'text-success-text' : 'text-error-text',
      )}
    >
      <Icon aria-hidden className='size-3.5' />
      {ready ? labels.checkReady : labels.checkFailed}
    </Label2>
  );
}

/** The oval with the live video, progress ring and result mark. */
function CaptureOval({ stage, video }: Pick<IBiometricCaptureProps, 'stage' | 'video'>) {
  const succeeded = stage === 'success';
  const finished = succeeded || stage === 'failure' || stage === 'failure-final';

  return (
    <div className='relative'>
      <div
        data-slot='biometric-oval'
        className={cn(
          'bg-neutral-0/10 relative flex h-42 w-[8.125rem] items-center justify-center overflow-hidden rounded-[50%] [&>video]:size-full [&>video]:object-cover',
          OVAL_BORDERS[stage] ?? ACTIVE_OVAL,
        )}
      >
        {video}
        {stage === 'processing' && (
          <div className='absolute inset-0 flex items-center justify-center'>
            <Spinner decorative color='inverse' size='xl' />
          </div>
        )}
      </div>
      {finished && (
        <div
          aria-hidden
          className={cn(
            'border-neutral-0 absolute top-2 -right-3.5 flex size-[2.125rem] items-center justify-center rounded-full border-2 [&>svg]:size-4',
            succeeded ? 'bg-success text-success-foreground' : 'bg-error text-error-foreground',
          )}
        >
          {succeeded ? <Check /> : <X />}
        </div>
      )}
    </div>
  );
}

const NO_CHECKS: IBiometricCheck[] = [];

/**
 * The screens of a face verification: consent, camera permission, device check,
 * capture and result (UX4G Biometric Capture).
 *
 * It only draws the `stage` you give it. Open the camera, run liveness and match
 * the face in your own code, against a certified service, and never set
 * `success` without a confirmed result from it.
 */
function BiometricCapture({
  className,
  stage,
  message = DEFAULT_MESSAGES[stage],
  description,
  notice,
  video,
  checks = NO_CHECKS,
  labels: labelsProp,
  onAllow,
  onDecline,
  onStart,
  onContinue,
  onRetry,
  onFallback,
  onFocus,
  'aria-label': ariaLabel = 'Face verification',
  ...props
}: IBiometricCaptureProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const rootRef = useRef<HTMLElement>(null);
  const lastFocused = useRef<Element | null>(null);

  const handleFocus = (event: FocusEvent<HTMLElement>) => {
    lastFocused.current = event.target;
    onFocus?.(event);
  };

  // A stage change can remove the focused button; without this, focus falls to the page.
  useLayoutEffect(() => {
    if (lastFocused.current && !lastFocused.current.isConnected) {
      lastFocused.current = null;
      if (document.activeElement === document.body) rootRef.current?.focus();
    }
  }, [stage]);

  const allReady = checks.length > 0 && checks.every(check => check.status === 'ready');
  const failed = stage === 'failure' || stage === 'failure-final';

  /** The announced text. It keeps its place in the tree so a change is read out. */
  const status = (
    <div role='status' className='flex flex-col gap-1 text-center'>
      <Body1
        className={cn(
          'tracking-normal',
          stage === 'consent' ? 'text-xl leading-[1.625rem] font-bold' : 'font-semibold',
          failed ? 'text-error-text' : 'text-neutral',
        )}
      >
        {message}
      </Body1>
      {description && <Body2 className='tracking-normal text-neutral-700'>{description}</Body2>}
    </div>
  );

  const before =
    stage === 'consent' ? (
      <div
        aria-hidden
        className='bg-primary-50 text-primary flex size-20 items-center justify-center rounded-[0.5rem]'
      >
        <ShieldCheck className='size-10' />
      </div>
    ) : stage === 'camera-permission' ? (
      <Video aria-hidden className='text-primary size-9' />
    ) : stage === 'device-check' ? null : (
      <div className='flex w-full flex-col items-center gap-3 rounded-[1rem] bg-neutral-900 px-3.5 py-4 dark:bg-neutral-100'>
        {allReady && (
          <Label2 className='bg-success text-success-foreground flex items-center gap-1.5 rounded-[0.5rem] px-2.5 py-1 tracking-normal'>
            <Check aria-hidden className='size-3.5' />
            {labels.allReady}
          </Label2>
        )}
        <CaptureOval stage={stage} video={video} />
      </div>
    );

  return (
    <section
      ref={rootRef}
      tabIndex={-1}
      aria-label={ariaLabel}
      aria-busy={stage === 'processing' || undefined}
      data-stage={stage}
      onFocus={handleFocus}
      className={cn(
        'focus-visible:shadow-focus-ring flex w-full max-w-80 flex-col items-center gap-4 rounded-[0.75rem] bg-neutral-50 px-5 py-7 focus-visible:outline-hidden',
        className,
      )}
      {...props}
    >
      {before}
      {status}

      {stage === 'device-check' && (
        <>
          <ul
            aria-label={labels.deviceCheck}
            className='m-0 flex w-full list-none flex-col gap-2 p-0'
          >
            {checks.map(check => (
              <li key={check.id} className='flex flex-wrap items-center justify-between gap-2'>
                <Label1 className='font-normal tracking-normal text-neutral-700'>
                  {check.label}
                </Label1>
                <CheckStatus status={check.status} labels={labels} />
              </li>
            ))}
          </ul>
          <Button size='l' className='w-full' disabled={!allReady} onClick={onStart}>
            {labels.start}
          </Button>
        </>
      )}

      {stage === 'consent' && (
        <div className='flex w-full flex-col gap-2'>
          <Button size='l' className='w-full' onClick={onAllow}>
            {labels.allow}
          </Button>
          {onDecline && (
            <Button size='l' variant='outline' className='w-full' onClick={onDecline}>
              {labels.decline}
            </Button>
          )}
        </div>
      )}

      {failed && notice && (
        <Body3
          className={cn(
            'w-full rounded-[0.25rem] border px-2 py-1 text-center font-medium tracking-normal',
            stage === 'failure-final'
              ? 'border-error-border bg-error-50 text-error-text'
              : 'border-warning-border bg-warning-50 text-warning-text',
          )}
        >
          {notice}
        </Body3>
      )}

      {stage === 'success' && onContinue && (
        <Button className='w-full' onClick={onContinue}>
          {labels.continue}
        </Button>
      )}

      {failed && (onRetry || onFallback) && (
        <div className='flex w-full flex-col gap-2'>
          {onRetry && (
            <Button className='w-full' onClick={onRetry}>
              {labels.retry}
            </Button>
          )}
          {onFallback && (
            <Button variant='outline' className='w-full' onClick={onFallback}>
              {labels.fallback}
            </Button>
          )}
        </div>
      )}
    </section>
  );
}

export type {
  IBiometricCaptureLabels,
  IBiometricCaptureProps,
  IBiometricCheck,
  TBiometricCaptureStage,
};

export { BiometricCapture };
