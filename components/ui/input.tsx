'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react';
import { ComponentProps, MouseEvent, ReactNode } from 'react';

import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 input: heights 32 / 40 / 48 / 56px (s, m, l, xl), 12px padding, a 1px
 * border at 8px radius. Focus on the input swaps the border for a 2px primary
 * outline; an action button shows its own focus ring instead. `status` colours the
 * border from the -600 step. The error status sets `aria-invalid` unless you pass
 * it yourself. On narrow screens `m` steps up to the `l` metrics (48px, 16px text),
 * as in UX4G's own CSS. The leading icon and action buttons are neutral-700
 * (text-neutral-secondary).
 */
const INPUT_VARIANTS = cva(
  'bg-neutral-0 flex w-full cursor-text items-center gap-2 rounded-[0.5rem] border px-3 text-neutral-900 transition-[color,background-color,border-color] duration-150 has-[[data-slot=input]:focus]:border-neutral-0! has-[[data-slot=input]:focus]:outline-2 has-[[data-slot=input]:focus]:outline-primary-600 has-[input:disabled]:pointer-events-none has-[input:disabled]:cursor-not-allowed has-[input:disabled]:bg-neutral-200 has-[input:disabled]:text-neutral/25 has-[input:disabled]:select-none dark:has-[input:disabled]:bg-neutral/25 [&>svg]:shrink-0 [&>svg]:text-neutral-700 has-[input:disabled]:[&_svg]:text-neutral/25',
  {
    variants: {
      // Sizes the leading icon (a direct svg child) and the action-button icons only,
      // so custom `suffix` content keeps its own size.
      size: {
        s: 'h-8 text-sm leading-5 [&_[data-slot=input-action]>svg]:size-4 [&>svg]:size-4',
        m: 'mobile:h-12 mobile:text-base mobile:leading-6 mobile:[&_[data-slot=input-action]>svg]:size-5 mobile:[&>svg]:size-5 h-10 text-sm leading-5 [&_[data-slot=input-action]>svg]:size-[18px] [&>svg]:size-[18px]',
        l: 'h-12 text-base leading-6 [&_[data-slot=input-action]>svg]:size-5 [&>svg]:size-5',
        xl: 'h-14 text-base leading-6 [&_[data-slot=input-action]>svg]:size-5 [&>svg]:size-5',
      },
      status: {
        default: 'border-neutral-200 hover:border-neutral-300',
        error: 'border-error-600',
        success: 'border-success-600',
        warning: 'border-warning-600',
      },
    },
    defaultVariants: {
      size: 'm',
      status: 'default',
    },
  },
);

type TInputStatus = NonNullable<VariantProps<typeof INPUT_VARIANTS>['status']>;
type TInputSize = NonNullable<VariantProps<typeof INPUT_VARIANTS>['size']>;

interface IInputProps
  extends Omit<ComponentProps<'input'>, 'size'>,
    VariantProps<typeof INPUT_VARIANTS> {
  prefixIcon?: ReactNode;
  suffix?: ReactNode;
  /** Renders a clear button while `value` is not empty. Focus returns to the input. */
  onClear?: () => void;
  containerClassName?: string;
}

/** Elements inside the field that handle their own pointer presses. */
const INTERACTIVE = 'input, button, a, select, textarea, [tabindex]';

/** A press on the field's padding or icon focuses the input, as a wrapping label would. */
function focusInputOnPress(event: MouseEvent<HTMLDivElement>) {
  if ((event.target as Element).closest(INTERACTIVE)) return;
  const input = event.currentTarget.querySelector<HTMLInputElement>('[data-slot=input]');
  if (!input || input.disabled) return;
  event.preventDefault();
  input.focus();
}

/**
 * Text field with optional leading icon, clear button and trailing slot.
 *
 * The field is a `div`, not a `label`, so action-button names don't leak into the
 * input's accessible name. Name the input with a `<Label htmlFor>` or `aria-label`.
 */
function Input({
  className,
  containerClassName,
  size,
  status,
  prefixIcon,
  suffix,
  onClear,
  value,
  'aria-invalid': ariaInvalid = status === 'error' ? true : undefined,
  ...props
}: IInputProps) {
  const hasValue = value !== undefined && value !== null && String(value) !== '';

  const handleClear = (event: MouseEvent<HTMLButtonElement>) => {
    const input = event.currentTarget
      .closest('[data-slot=input-field]')
      ?.querySelector<HTMLInputElement>('[data-slot=input]');
    onClear?.();
    // The clear button unmounts with the value; keep focus in the field.
    input?.focus();
  };

  return (
    <div
      data-slot='input-field'
      className={cn(INPUT_VARIANTS({ size, status, className: containerClassName }))}
      onMouseDown={focusInputOnPress}
    >
      {prefixIcon}
      <input
        data-slot='input'
        className={cn(
          'min-w-0 flex-1 bg-transparent leading-[inherit] placeholder:text-neutral-500 focus-visible:outline-hidden',
          className,
        )}
        value={value}
        aria-invalid={ariaInvalid}
        {...props}
      />
      {hasValue && onClear && (
        <InputActionButton aria-label='Clear' onClick={handleClear}>
          <X aria-hidden />
        </InputActionButton>
      )}
      {suffix}
    </div>
  );
}

/** Icon button for the end of an `Input`, such as clear or show/hide password. Needs an `aria-label`. */
function InputActionButton({ className, type = 'button', ...props }: ComponentProps<'button'>) {
  return (
    <button
      type={type}
      data-slot='input-action'
      className={cn(
        'hover:bg-neutral/5 focus-visible:shadow-focus-ring flex shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-700 transition-colors focus-visible:outline-hidden',
        className,
      )}
      {...props}
    />
  );
}

/** Groups several `InputActionButton`s with the 8px gap UX4G uses. Place inside `suffix`. */
function InputActions({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('flex items-center gap-2', className)} {...props} />;
}

const MESSAGE_ICONS = {
  default: Info,
  error: CircleAlert,
  success: CircleCheck,
  warning: TriangleAlert,
} as const;

/** 3.4 helper text: neutral tertiary, or the status text role (800 light, 300 dark). */
const MESSAGE_VARIANTS = cva('mt-1 flex items-center gap-1 font-normal tracking-normal', {
  variants: {
    size: {
      s: 'text-xs leading-4 [&>svg]:size-3.5',
      m: 'mobile:text-sm mobile:leading-5 mobile:[&>svg]:size-4 text-xs leading-4 [&>svg]:size-3.5',
      l: 'text-sm leading-5 [&>svg]:size-4',
      xl: 'text-sm leading-5 [&>svg]:size-4',
    },
    status: {
      default: 'text-neutral-500 dark:text-neutral-600',
      error: 'text-error-text',
      success: 'text-success-text',
      warning: 'text-warning-text',
    },
  },
  defaultVariants: { size: 'm', status: 'default' },
});

/**
 * 3.4 helper icon: the default icon follows the text; status icons use the 600 step
 * (`--ux4g-text-{status}-default`), not the 800 text colour.
 */
const MESSAGE_ICON_COLORS = {
  default: undefined,
  error: 'text-error-icon',
  success: 'text-success-icon',
  warning: 'text-warning-icon',
} as const;

interface IInputMessageProps extends ComponentProps<'span'> {
  status?: TInputStatus;
  /** Match the size of the `Input` it sits under. */
  size?: TInputSize;
}

/**
 * Helper or validation text with a status icon, shown beneath an Input, Textarea or
 * Dropdown. Give it an `id` and point the control's `aria-describedby` at it.
 */
function InputMessage({
  className,
  status = 'default',
  size = 'm',
  children,
  ...props
}: IInputMessageProps) {
  const Icon = MESSAGE_ICONS[status];

  return (
    // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- 3.4's helper type scale is set by the size variants; a plain span avoids the typography dependency
    <span className={cn(MESSAGE_VARIANTS({ size, status }), className)} {...props}>
      <Icon aria-hidden className={cn('shrink-0', MESSAGE_ICON_COLORS[status])} />
      {children}
    </span>
  );
}

export type { TInputSize, TInputStatus };

export { Input, InputActionButton, InputActions, InputMessage, INPUT_VARIANTS };
