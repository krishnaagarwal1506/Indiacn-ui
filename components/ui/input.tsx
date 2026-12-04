'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react';
import { ComponentProps, ReactNode } from 'react';

import { Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 input: heights 32 / 40 / 48 / 56px (s, m, l, xl), 12px padding, a 1px
 * border at 8px radius. Focus swaps the border for a 2px primary outline, and
 * status colours the border from the -600 step. The error state sets
 * `aria-invalid` unless you pass it yourself. On narrow screens `m` steps up
 * to the `l` metrics (48px, 16px text), as in UX4G's own CSS.
 */
const INPUT_VARIANTS = cva(
  'bg-neutral-0 flex w-full items-center gap-2 rounded-[0.5rem] border px-3 text-neutral-900 transition-[color,background-color,border-color] duration-150 focus-within:border-neutral-0! focus-within:outline-2 focus-within:outline-primary-600 has-[input:disabled]:pointer-events-none has-[input:disabled]:cursor-not-allowed has-[input:disabled]:bg-neutral-200 has-[input:disabled]:text-neutral/25 has-[input:disabled]:select-none dark:has-[input:disabled]:bg-neutral/25 [&_svg]:shrink-0 [&>svg]:text-neutral-900 has-[input:disabled]:[&_svg]:text-neutral/25',
  {
    variants: {
      size: {
        s: 'h-8 text-sm leading-5 [&_svg]:size-4',
        m: 'h-10 text-sm leading-5 [&_svg]:size-[18px] [@media(max-width:768px)]:h-12 [@media(max-width:768px)]:text-base [@media(max-width:768px)]:leading-6 [@media(max-width:768px)]:[&_svg]:size-5',
        l: 'h-12 text-base leading-6 [&_svg]:size-5',
        xl: 'h-14 text-base leading-6 [&_svg]:size-5',
      },
      state: {
        default: 'border-neutral-200 hover:border-neutral-300',
        error: 'border-error-600',
        success: 'border-success-600',
        warning: 'border-warning-600',
      },
    },
    defaultVariants: {
      size: 'm',
      state: 'default',
    },
  },
);

type TInputState = NonNullable<VariantProps<typeof INPUT_VARIANTS>['state']>;
type TInputSize = NonNullable<VariantProps<typeof INPUT_VARIANTS>['size']>;

interface IInputProps
  extends Omit<ComponentProps<'input'>, 'size'>,
    VariantProps<typeof INPUT_VARIANTS> {
  prefixIcon?: ReactNode;
  suffix?: ReactNode;
  onClear?: () => void;
  containerClassName?: string;
}

/**
 * Text field with optional leading icon, clear button and trailing slot.
 *
 * The field is a label element, so clicking anywhere inside focuses the input
 * without a click handler.
 */
function Input({
  className,
  containerClassName,
  size,
  state,
  prefixIcon,
  suffix,
  onClear,
  value,
  'aria-invalid': ariaInvalid = state === 'error' ? true : undefined,
  ...props
}: IInputProps) {
  return (
    <label className={cn(INPUT_VARIANTS({ size, state, className: containerClassName }))}>
      {prefixIcon}
      <input
        className={cn(
          'min-w-0 flex-1 bg-transparent leading-[inherit] outline-none placeholder:text-neutral-500',
          className,
        )}
        value={value}
        aria-invalid={ariaInvalid}
        {...props}
      />
      {value && onClear && (
        <InputActionButton aria-label='Clear' onClick={onClear}>
          <X aria-hidden />
        </InputActionButton>
      )}
      {suffix}
    </label>
  );
}

/** Icon button for the end of an `Input`, such as clear or show/hide password. Needs an `aria-label`. */
function InputActionButton({ className, type = 'button', ...props }: ComponentProps<'button'>) {
  return (
    <button
      type={type}
      className={cn(
        'hover:bg-neutral/5 focus-visible:outline-primary-600 flex shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-700 transition-colors focus-visible:outline-2',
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

const MESSAGE_VARIANTS = cva('mt-1 flex items-center gap-1 font-normal tracking-normal', {
  variants: {
    size: {
      s: 'text-xs leading-4 [&>svg]:size-3.5',
      m: 'text-xs leading-4 [&>svg]:size-3.5 [@media(max-width:768px)]:text-sm [@media(max-width:768px)]:leading-5 [@media(max-width:768px)]:[&>svg]:size-4',
      l: 'text-sm leading-5 [&>svg]:size-4',
      xl: 'text-sm leading-5 [&>svg]:size-4',
    },
    state: {
      default: 'text-neutral-500 dark:text-neutral-600',
      error: 'text-error-800 dark:text-error-600',
      success: 'text-success-800 dark:text-success-600',
      warning: 'text-warning-800 dark:text-warning-600',
    },
  },
  defaultVariants: { size: 'm', state: 'default' },
});

interface IInputMessageProps extends ComponentProps<typeof Label2> {
  state?: TInputState;
  /** Match the size of the `Input` it sits under. */
  size?: TInputSize;
}

/** Helper or validation text shown beneath an Input or Textarea, with a status icon. */
function InputMessage({
  className,
  state = 'default',
  size = 'm',
  children,
  ...props
}: IInputMessageProps) {
  const Icon = MESSAGE_ICONS[state];

  return (
    <Label2 className={cn(MESSAGE_VARIANTS({ size, state }), className)} {...props}>
      <Icon aria-hidden />
      {children}
    </Label2>
  );
}

export type { TInputSize, TInputState };

export { Input, InputActionButton, InputActions, InputMessage, INPUT_VARIANTS };
