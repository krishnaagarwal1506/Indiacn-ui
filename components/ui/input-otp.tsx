'use client';

import { Lock } from 'lucide-react';
import {
  ChangeEvent,
  ComponentProps,
  FocusEvent,
  Fragment,
  MouseEvent,
  ReactNode,
  SyntheticEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';

import { InputMessage } from '@/components/ui/input';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 OTP input: 52x56px slots with an 8px radius and a 1px neutral-200 border, 8px
 * apart, with a dash between them that goes away below 768px, where the slots share the width.
 * The label (14px medium, neutral-700), the slots and the line below (14/22) are 8px apart.
 * Digits are 14/20. The slot in use has a 2px primary outline and a blinking 1x16px caret.
 * Success and error colour the borders with the 600 step; locked fills the slots neutral-200.
 * An error shakes the slots for 0.36s, unless reduced motion is asked for.
 *
 * Departures from 3.4:
 * - 3.4 renders one text box per digit, named "Digit 1" and so on. Here one real input lies
 *   over the drawn slots. A screen reader meets a single field, and paste, SMS autofill
 *   (`one-time-code`), `required` and form submission are the browser's own. Digits are
 *   entered and deleted at the end.
 * - The helper icon is the shared InputMessage's, not 3.4's 24px circle.
 */

const DEFAULT_LENGTH = 6;
const MS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const SHAKE_MS = 360;

type TInputOTPStatus = 'default' | 'success' | 'error';

const SLOT_STATUS_CLASSES = {
  default: 'border-neutral-200',
  success: 'border-success-600',
  error: 'border-error-600',
} as const;

interface IInputOTPProps
  extends Omit<
    ComponentProps<'input'>,
    'value' | 'defaultValue' | 'type' | 'size' | 'maxLength' | 'minLength' | 'pattern' | 'children'
  > {
  /** Number of digits. */
  length?: number;
  value?: string;
  defaultValue?: string;
  /** Called with the digits entered so far. */
  onValueChange?: (value: string) => void;
  /** Called when the last digit is filled in. */
  onComplete?: (value: string) => void;
  /** Visible label. Without it, name the field with `aria-label` or a `FormField`. */
  label?: ReactNode;
  /** Text under the slots, in the colour of `status`. */
  helpText?: ReactNode;
  /** Shown at the end of the line under the slots: an `InputOTPResend`. */
  action?: ReactNode;
  status?: TInputOTPStatus;
  /** Too many attempts: disables the field and shows `helpText` with a lock. */
  locked?: boolean;
  /** Draw the dashes between the slots. Default `true`. */
  separator?: boolean;
  /** Classes for the wrapper rather than the `input`. */
  containerClassName?: string;
}

/** One-time password field: a single input drawn as a row of digit slots. */
function InputOTP({
  className,
  containerClassName,
  length = DEFAULT_LENGTH,
  value,
  defaultValue = '',
  onValueChange,
  onComplete,
  onChange,
  onFocus,
  onBlur,
  onSelect,
  label,
  helpText,
  action,
  status = 'default',
  locked = false,
  separator = true,
  disabled,
  placeholder = '-',
  id,
  'aria-describedby': ariaDescribedby,
  'aria-invalid': ariaInvalid = status === 'error' ? true : undefined,
  ...props
}: IInputOTPProps) {
  const generatedId = useId();
  const inputId = id ?? `${generatedId}-otp`;
  const helpId = `${generatedId}-help`;
  const slotsRef = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState(false);
  /** Selected digits, from and to, as when Tab selects the whole field. */
  const [selection, setSelection] = useState<[number, number] | null>(null);

  const toCode = (text: string) => text.replace(/\D/g, '').slice(0, length);
  const [internal, setInternal] = useState(() => toCode(defaultValue));
  const code = value === undefined ? internal : toCode(value);

  const isDisabled = disabled || locked;
  const showHelp = helpText !== undefined && helpText !== null && helpText !== false;
  const isFocused = focused && !isDisabled;
  const activeIndex = isFocused ? Math.min(selection?.[0] ?? code.length, length - 1) : -1;
  const isSelected = (index: number) =>
    isFocused && selection !== null && index >= selection[0] && index < selection[1];

  useEffect(() => {
    if (status !== 'error') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    slotsRef.current?.animate?.(
      [0, -6, 6, -4, 4, 0].map(x => ({ transform: `translateX(${x}px)` })),
      { duration: SHAKE_MS, easing: 'ease-in-out' },
    );
  }, [status]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = toCode(event.target.value);
    event.target.value = next;
    setSelection(null);
    if (value === undefined) setInternal(next);
    onChange?.(event);
    if (next === code) return;
    onValueChange?.(next);
    if (next.length === length) onComplete?.(next);
  };

  const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
    setFocused(true);
    onFocus?.(event);
  };

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    setFocused(false);
    onBlur?.(event);
  };

  /** The drawn caret is always after the last digit, so the real one stays there too. */
  const handleSelect = (event: SyntheticEvent<HTMLInputElement>) => {
    onSelect?.(event);
    const input = event.currentTarget;
    const end = input.value.length;
    const from = input.selectionStart ?? end;
    const to = input.selectionEnd ?? end;
    // A selection (Tab or select all, then type or copy) stays, and its slots are tinted.
    setSelection(from === to ? null : [from, to]);
    if (from === to && from !== end) input.setSelectionRange(end, end);
  };

  return (
    <div
      data-slot='input-otp'
      data-status={status}
      data-locked={locked ? '' : undefined}
      className={cn('mobile:flex mobile:w-full inline-flex flex-col gap-2', containerClassName)}
    >
      {label && (
        <label
          htmlFor={inputId}
          className='w-fit text-sm leading-[1.125rem] font-medium text-neutral-700'
        >
          {label}
        </label>
      )}

      <div ref={slotsRef} className='relative'>
        <div aria-hidden className='flex items-center gap-2'>
          {Array.from({ length }, (_, index) => {
            const digit = code[index];
            const isActive = index === activeIndex;
            return (
              <Fragment key={index}>
                {index > 0 && separator && (
                  <div className='mobile:hidden h-px w-2 shrink-0 bg-neutral-700' />
                )}
                <div
                  data-slot='input-otp-slot'
                  data-active={isActive ? '' : undefined}
                  className={cn(
                    'bg-neutral-0 text-neutral mobile:w-auto flex h-14 w-13 min-w-0 flex-1 items-center justify-center rounded-[0.5rem] border text-sm leading-5',
                    SLOT_STATUS_CLASSES[status],
                    isSelected(index) && 'bg-primary-100',
                    isActive && 'outline-primary-600 border-neutral-0 outline-2',
                    isDisabled &&
                      'text-neutral/25 dark:bg-neutral/25 border-neutral-200 bg-neutral-200',
                  )}
                >
                  {digit ??
                    (isActive ? (
                      <div className='bg-neutral h-4 w-px animate-pulse motion-reduce:animate-none' />
                    ) : (
                      <div className={cn('text-base', !isDisabled && 'text-neutral-700')}>
                        {placeholder}
                      </div>
                    ))}
                </div>
              </Fragment>
            );
          })}
        </div>
        <input
          type='text'
          inputMode='numeric'
          autoComplete='one-time-code'
          pattern={`[0-9]{${length}}`}
          title={`${length} digits`}
          {...props}
          id={inputId}
          disabled={isDisabled}
          value={code}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onSelect={handleSelect}
          aria-invalid={ariaInvalid}
          aria-describedby={
            [ariaDescribedby, showHelp && helpId].filter(Boolean).join(' ') || undefined
          }
          // Invisible, because the slots show the digits and the focus. 16px text keeps iOS
          // from zooming in on it.
          className={cn(
            'absolute inset-0 size-full cursor-text text-base opacity-0 disabled:cursor-not-allowed',
            className,
          )}
        />
      </div>

      {(showHelp || action) && (
        <div className='flex w-full flex-wrap items-center justify-between gap-2 text-sm leading-[1.375rem] text-neutral-500 dark:text-neutral-600'>
          {/* Mounted with the field, so a new status message is announced. */}
          <div id={helpId} aria-live='polite'>
            {showHelp &&
              (locked ? (
                <div className='flex items-center gap-1'>
                  <Lock aria-hidden className='size-4 shrink-0' />
                  {helpText}
                </div>
              ) : status === 'default' ? (
                helpText
              ) : (
                <InputMessage size='l' status={status} className='mt-0'>
                  {helpText}
                </InputMessage>
              ))}
          </div>
          {action && <div className='ms-auto text-end'>{action}</div>}
        </div>
      )}
    </div>
  );
}

/** `83` as `01:23`. */
function formatClock(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / SECONDS_PER_MINUTE);
  const seconds = totalSeconds % SECONDS_PER_MINUTE;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

interface IInputOTPCountdownProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Seconds to count down from. A new number starts it again. */
  seconds: number;
  /** Text before the time, such as `Locked for`. */
  prefix?: string;
  /** Called once, when the time is up. */
  onComplete?: () => void;
}

/**
 * Time left as `mm:ss`. It follows the clock, so it is right after a phone sleeps or the tab
 * was in the background. A `timer`, which screen readers do not read out every second.
 */
function InputOTPCountdown({
  className,
  seconds,
  prefix,
  onComplete,
  ...props
}: IInputOTPCountdownProps) {
  const [left, setLeft] = useState(seconds);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  useEffect(() => {
    const end = Date.now() + seconds * MS_PER_SECOND;
    const tick = () => {
      const next = Math.max(0, Math.ceil((end - Date.now()) / MS_PER_SECOND));
      setLeft(next);
      if (next > 0) return;
      clearInterval(timer);
      onCompleteRef.current?.();
    };
    const timer = setInterval(tick, MS_PER_SECOND);
    return () => clearInterval(timer);
  }, [seconds]);

  return (
    <div role='timer' className={cn('inline tabular-nums', className)} {...props}>
      {prefix ? `${prefix} ` : ''}
      {formatClock(left)}
    </div>
  );
}

interface IInputOTPResendProps extends Omit<ComponentProps<'button'>, 'children'> {
  /** Seconds before another code can be asked for. It starts again after each resend. */
  seconds?: number;
  /** Called when the button is pressed. */
  onResend?: () => void;
  /** Text before the time. */
  prefix?: string;
  /** Text of the button. */
  children?: ReactNode;
}

/** Counts down, then turns into a button that asks for a new code. */
function InputOTPResend({
  className,
  seconds = 30,
  onResend,
  prefix = 'Resend in',
  children = 'Resend OTP',
  onClick,
  ...props
}: IInputOTPResendProps) {
  const [waiting, setWaiting] = useState(true);
  const handleComplete = () => setWaiting(false);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    setWaiting(true);
    onResend?.();
  };

  if (waiting) {
    return <InputOTPCountdown seconds={seconds} prefix={prefix} onComplete={handleComplete} />;
  }

  return (
    <button
      type='button'
      className={cn(
        'text-primary focus-visible:shadow-focus-ring cursor-pointer rounded-[0.25rem] font-medium hover:underline focus-visible:outline-hidden disabled:pointer-events-none disabled:opacity-[0.38]',
        className,
      )}
      onClick={handleClick}
      {...props}
    >
      {children}
    </button>
  );
}

export type { IInputOTPCountdownProps, IInputOTPProps, IInputOTPResendProps, TInputOTPStatus };

export { InputOTP, InputOTPCountdown, InputOTPResend };
