'use client';

import {
  ComponentProps,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

import { Progress, ProgressBar } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 session timer (`ux4g-session-timer`, `ux4g-session-progress-fill`): the time left at
 * 48px bold on a 48px line with tabular figures, in primary, or the warning colour near the end.
 * Under it an 8px round bar on neutral-100 whose fill shrinks in 0.3s.
 *
 * Departures from 3.4:
 * - The time is worked out from a deadline and the clock, so it is right after the tab was in
 *   the background or the device slept.
 * - 3.4 makes the time itself `aria-live`, which reads out every second. Here it is a `timer`,
 *   and a separate line is announced only when a threshold is passed.
 * - The warning time uses the warning text colour (800 light, 300 dark) to pass AA.
 * - The bar is hidden from screen readers. It repeats the time.
 */

const MS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3600;
const PERCENT = 100;
const DEFAULT_WARNING_AT = 60;
const DEFAULT_ANNOUNCE_AT = [300, 120, 60, 30, 10];

/** `287` as `04:47`, and `85500` as `23:45:00`. */
function formatTimeLeft(totalSeconds: number): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  const hours = Math.floor(totalSeconds / SECONDS_PER_HOUR);
  const minutes = Math.floor((totalSeconds % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE);
  const clock = `${pad(minutes)}:${pad(totalSeconds % SECONDS_PER_MINUTE)}`;
  return hours > 0 ? `${pad(hours)}:${clock}` : clock;
}

/** `120` as `2 minutes left`, for announcements. */
function describeTimeLeft(totalSeconds: number): string {
  if (totalSeconds <= 0) return 'Time is up';
  const minutes = Math.floor(totalSeconds / SECONDS_PER_MINUTE);
  const seconds = totalSeconds % SECONDS_PER_MINUTE;
  const parts = [
    minutes > 0 && `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`,
    seconds > 0 && `${seconds} ${seconds === 1 ? 'second' : 'seconds'}`,
  ];
  return `${parts.filter(Boolean).join(' ')} left`;
}

/** The server does not know the visitor's clock, so nothing is shown until the browser does. */
const getServerSeconds = () => null;

/**
 * Whole seconds until `deadline` (milliseconds since 1970), updated each second and when the
 * tab is shown again. `null` while rendering on the server; 0 once the deadline has passed.
 */
function useSecondsLeft(deadline: number): number | null {
  const getSeconds = useCallback(
    () => Math.max(0, Math.ceil((deadline - Date.now()) / MS_PER_SECOND)),
    [deadline],
  );

  const subscribe = useCallback(
    (onChange: () => void) => {
      let timer: ReturnType<typeof setTimeout> | undefined;
      const schedule = () => {
        clearTimeout(timer);
        const left = deadline - Date.now();
        // Wake just as the shown second changes, so the display does not skip one.
        if (left > 0) timer = setTimeout(tick, left % MS_PER_SECOND || MS_PER_SECOND);
      };
      const tick = () => {
        onChange();
        schedule();
      };
      schedule();
      document.addEventListener('visibilitychange', tick);
      return () => {
        clearTimeout(timer);
        document.removeEventListener('visibilitychange', tick);
      };
    },
    [deadline],
  );

  return useSyncExternalStore(subscribe, getSeconds, getServerSeconds);
}

/** Calls `onExpire` once for each deadline that is reached. */
function useExpire(deadline: number, secondsLeft: number | null, onExpire?: () => void) {
  const expiredRef = useRef<number | null>(null);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  });

  useEffect(() => {
    if (secondsLeft !== 0 || expiredRef.current === deadline) return;
    expiredRef.current = deadline;
    onExpireRef.current?.();
  }, [deadline, secondsLeft]);
}

interface ISessionCountdownProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** When the time is up, in milliseconds since 1970. */
  deadline: number;
  /** Called once when the deadline passes, or on mount if it already has. */
  onExpire?: () => void;
}

/** Only the time left, in the text size around it. For a lockout or a resend wait. */
function SessionCountdown({
  className,
  deadline,
  onExpire,
  'aria-label': ariaLabel = 'Time left',
  ...props
}: ISessionCountdownProps) {
  const secondsLeft = useSecondsLeft(deadline);
  useExpire(deadline, secondsLeft, onExpire);

  return (
    <div
      role='timer'
      data-slot='session-countdown'
      aria-label={ariaLabel}
      className={cn('inline tabular-nums', className)}
      {...props}
    >
      {secondsLeft === null ? '--:--' : formatTimeLeft(secondsLeft)}
    </div>
  );
}

interface ISessionTimerProps extends ISessionCountdownProps {
  /** Length of the whole countdown in seconds. Draws the bar; without it there is none. */
  duration?: number;
  /** Seconds left at which the warning colours start. */
  warningAt?: number;
  /** Seconds left at which screen readers are told the time. */
  announceAt?: number[];
  /** Text of the announcements, for a translation. */
  announcement?: (secondsLeft: number) => string;
}

/** Large countdown to a deadline, with a bar (UX4G 3.4 session timeout timer). */
function SessionTimer({
  className,
  deadline,
  duration,
  warningAt = DEFAULT_WARNING_AT,
  announceAt = DEFAULT_ANNOUNCE_AT,
  announcement = describeTimeLeft,
  onExpire,
  'aria-label': ariaLabel,
  ...props
}: ISessionTimerProps) {
  const secondsLeft = useSecondsLeft(deadline);
  const [previous, setPrevious] = useState({ deadline, secondsLeft });
  const [announced, setAnnounced] = useState('');

  // Compare with the last render, so waking from sleep past several thresholds is one message.
  if (previous.secondsLeft !== secondsLeft || previous.deadline !== deadline) {
    setPrevious({ deadline, secondsLeft });
    if (previous.deadline !== deadline) {
      setAnnounced('');
    } else if (previous.secondsLeft !== null && secondsLeft !== null) {
      const before = previous.secondsLeft;
      const crossed = [...announceAt, 0].some(at => before > at && secondsLeft <= at);
      if (crossed) setAnnounced(announcement(secondsLeft));
    }
  }

  const warning = secondsLeft !== null && secondsLeft <= warningAt;
  const percentage =
    duration && secondsLeft !== null
      ? Math.min(PERCENT, (secondsLeft / duration) * PERCENT)
      : PERCENT;

  return (
    <div
      data-slot='session-timer'
      data-state={warning ? 'warning' : 'normal'}
      className={cn('flex w-full flex-col items-center gap-4', className)}
      {...props}
    >
      <SessionCountdown
        deadline={deadline}
        onExpire={onExpire}
        aria-label={ariaLabel}
        className={cn(
          'text-5xl leading-none font-bold',
          warning ? 'text-warning-text' : 'text-primary',
        )}
      />
      {duration !== undefined && (
        <Progress aria-hidden value={Math.round(percentage)}>
          <ProgressBar
            theme={warning ? 'warning' : 'primary'}
            value={percentage}
            className='duration-300 motion-reduce:transition-none'
          />
        </Progress>
      )}
      <div role='status' className='sr-only'>
        {announced}
      </div>
    </div>
  );
}

export type { ISessionCountdownProps, ISessionTimerProps };

export { formatTimeLeft, SessionCountdown, SessionTimer, useSecondsLeft };
