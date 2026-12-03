'use client';

import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { ComponentProps, MouseEvent, ReactNode } from 'react';

import { Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

interface IButtonProps
  extends Omit<ComponentProps<'button'>, 'color'>,
    VariantProps<typeof BUTTON_VARIANTS> {
  asChild?: boolean;
  loading?: boolean;
  prefixIcon?: ReactNode;
  suffixIcon?: ReactNode;
  contentContainerClassName?: string;
  iconButton?: boolean;
}

/*
 * UX4G 3.4 buttons. Heights are min-height: xs 24, s 32, m 40, l 48, xl 56px. Horizontal
 * padding is 12px (xs, s), 16px (m) and 20px (l, xl); the label is medium weight, 12/16 (xs),
 * 14/18 (s) and 16/20 (m, l, xl); the radius is 4px for xs and 8px for the rest.
 * Icon buttons are square at the same ladder with 14/16/18/20/24px icons and an 8px radius
 * (`pill` makes any button fully round, as in 3.4's pill stories). Colours use the 3.4 semantic backgrounds: the light values
 * map to the scale steps below and `dark:` is added where 3.4's dark value is a different step.
 * 3.4 defines filled primary and danger, outline primary, danger and neutral, text primary,
 * danger and neutral, and tonal primary. Filled neutral, tonal danger and tonal neutral are
 * not in 3.4; they follow the same step pattern.
 */
const BUTTON_VARIANTS = cva(
  'inline-flex cursor-pointer items-center justify-center gap-1 border border-transparent font-medium whitespace-nowrap flex-nowrap outline-none transition-[color,background-color,border-color,box-shadow] duration-150 ease-in-out focus-visible:shadow-focus-ring disabled:pointer-events-none data-disabled:pointer-events-none',
  {
    variants: {
      variant: {
        filled:
          'data-disabled:border-neutral-300 data-disabled:bg-neutral-200 data-disabled:text-neutral-900/25 dark:data-disabled:bg-neutral-900/25',
        outline:
          'bg-neutral-0 data-disabled:border-neutral-300 data-disabled:bg-neutral-0 data-disabled:text-neutral-900/25 dark:data-disabled:text-neutral-900/25',
        tonal:
          'data-disabled:border-neutral-200 data-disabled:bg-neutral-200 data-disabled:text-neutral-900/25 dark:data-disabled:bg-neutral-900/25',
        text: 'bg-transparent data-disabled:bg-transparent data-disabled:text-neutral-900/25 dark:data-disabled:text-neutral-900/25',
      },
      color: {
        primary: '',
        danger: '',
        neutral: '',
      },
      size: {
        xs: '',
        s: '',
        m: '',
        l: '',
        xl: '',
      },
      iconButton: {
        true: 'shrink-0',
        false: '',
      },
      pill: {
        true: '',
        false: '',
      },
    },
    compoundVariants: [
      // Colour x style
      {
        variant: 'filled',
        color: 'primary',
        className:
          'bg-primary-600 text-primary-foreground hover:bg-primary-700 active:bg-primary-800 dark:hover:bg-primary-500 dark:active:bg-primary-700',
      },
      {
        variant: 'filled',
        color: 'danger',
        className:
          'bg-error-600 text-error-foreground hover:bg-error-700 active:bg-error-800 dark:hover:bg-error-200 dark:active:bg-error-700',
      },
      {
        variant: 'filled',
        color: 'neutral',
        className:
          'bg-neutral-900 text-inverse-foreground hover:bg-neutral-800 active:bg-neutral-700',
      },
      {
        variant: 'outline',
        color: 'primary',
        className: 'border-primary-300 text-primary-600 hover:bg-primary-200 active:bg-primary-300',
      },
      {
        variant: 'outline',
        color: 'danger',
        className:
          'border-error-600 text-error-800 hover:bg-error-100 active:bg-error-200 dark:text-error-600',
      },
      {
        variant: 'outline',
        color: 'neutral',
        className:
          'border-neutral-300 text-neutral-900 hover:bg-neutral-200 active:bg-neutral-200 data-disabled:border-neutral-200 dark:hover:bg-neutral-100 dark:active:bg-neutral-100',
      },
      {
        variant: 'tonal',
        color: 'primary',
        className: 'bg-primary-100 text-primary-600 hover:bg-primary-200 active:bg-primary-300',
      },
      {
        variant: 'tonal',
        color: 'danger',
        className:
          'bg-error-100 text-error-800 hover:bg-error-200 active:bg-error-300 dark:text-error-600',
      },
      {
        variant: 'tonal',
        color: 'neutral',
        className:
          'bg-neutral-200 text-neutral-900 hover:bg-neutral-300 active:bg-neutral-300 dark:bg-neutral-100 dark:hover:bg-neutral-200 dark:active:bg-neutral-200',
      },
      {
        variant: 'text',
        color: 'primary',
        className: 'text-primary-600 hover:bg-primary-200 active:bg-primary-300',
      },
      {
        variant: 'text',
        color: 'danger',
        className: 'text-error-800 hover:bg-error-100 active:bg-error-200 dark:text-error-600',
      },
      {
        variant: 'text',
        color: 'neutral',
        className:
          'text-neutral-900 hover:bg-neutral-200 active:bg-neutral-200 dark:hover:bg-neutral-100 dark:active:bg-neutral-100',
      },

      // Regular button sizes
      {
        iconButton: false,
        size: 'xs',
        className: 'min-h-6 rounded-[0.25rem] px-3 text-xs/4 [&>svg]:size-4.5',
      },
      {
        iconButton: false,
        size: 's',
        className: 'min-h-8 rounded-[0.5rem] px-3 text-sm/4.5 [&>svg]:size-4.5',
      },
      {
        iconButton: false,
        size: 'm',
        className: 'min-h-10 rounded-[0.5rem] px-4 text-base/5 [&>svg]:size-4.5',
      },
      {
        iconButton: false,
        size: 'l',
        className: 'min-h-12 rounded-[0.5rem] px-5 text-base/5 [&>svg]:size-4.5',
      },
      {
        iconButton: false,
        size: 'xl',
        className: 'min-h-14 rounded-[0.5rem] px-5 text-base/5 [&>svg]:size-4.5',
      },

      // Icon button sizes: square, 14/16/18/20/24px icon, 8px radius
      {
        iconButton: true,
        size: 'xs',
        className: 'size-6 rounded-[0.5rem] p-0 [&>svg]:size-3.5 [&>svg]:shrink-0',
      },
      {
        iconButton: true,
        size: 's',
        className: 'size-8 rounded-[0.5rem] p-0 [&>svg]:size-4 [&>svg]:shrink-0',
      },
      {
        iconButton: true,
        size: 'm',
        className: 'size-10 rounded-[0.5rem] p-0 [&>svg]:size-4.5 [&>svg]:shrink-0',
      },
      {
        iconButton: true,
        size: 'l',
        className: 'size-12 rounded-[0.5rem] p-0 [&>svg]:size-5 [&>svg]:shrink-0',
      },
      {
        iconButton: true,
        size: 'xl',
        className: 'size-14 rounded-[0.5rem] p-0 [&>svg]:size-6 [&>svg]:shrink-0',
      },

      // Icon button: disabled keeps no background except filled/tonal, and the focus
      // outline is 3.4's own (2px primary, 2px offset) instead of the ring
      {
        iconButton: true,
        className:
          'focus-visible:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 focus-visible:outline-solid',
      },
      {
        iconButton: true,
        variant: ['filled', 'tonal'],
        className: 'data-disabled:border-transparent dark:data-disabled:bg-neutral-100',
      },
      {
        iconButton: true,
        variant: 'outline',
        className: 'data-disabled:border-neutral-200 data-disabled:bg-transparent',
      },
      { iconButton: true, variant: 'text', className: 'data-disabled:border-transparent' },

      { pill: true, className: 'rounded-full' },
    ],

    defaultVariants: {
      variant: 'filled',
      color: 'primary',
      size: 'm',
      iconButton: false,
      pill: false,
    },
  },
);

/** Undoes Label2's own type so the label keeps the size set on the button. */
const INHERIT_TYPE = 'text-[length:inherit] leading-[inherit] tracking-normal';

// Spinner colours, 3.4 `spinner-xs` (16px, 3px stroke). Filled buttons use `spinner-inverse`
// (white 25% to white; dark: neutral-50 to neutral-600 on the raw scale, our 900 and 300).
// Others use the button colour from strong to soft. 3.4 has no neutral spinner colours, so its
// `spinner-neutral-full` falls back to primary, as the neutral story shows.
const SPINNER_TONES = {
  inverse:
    '[--btn-spin-1:color-mix(in_srgb,var(--color-neutral-0)_25%,transparent)] [--btn-spin-2:var(--color-neutral-0)] dark:[--btn-spin-1:var(--color-neutral-900)] dark:[--btn-spin-2:var(--color-neutral-300)]',
  primary: '[--btn-spin-1:var(--color-primary-600)] [--btn-spin-2:var(--color-primary-100)]',
  danger: '[--btn-spin-1:var(--color-error-600)] [--btn-spin-2:var(--color-error-100)]',
} as const;

/**
 * A button following UX4G 3.4.
 *
 * Supports:
 * - Styles (`variant`): filled, outline, tonal, text
 * - Colours (`color`): primary, danger, neutral
 * - Five sizes: xs, s, m, l, xl (24, 32, 40, 48, 56px)
 * - Icon support with prefix/suffix positioning
 * - Pill shape (`pill`) for text and icon-only buttons
 * - Icon-only button mode
 * - Loading state with the 3.4 spinner
 * - Polymorphic rendering via Radix UI Slot
 *
 * @component
 * @example
 * ```tsx
 * <Button>Click me</Button>
 *
 * <Button variant='outline' color='danger' size='l'>Delete</Button>
 *
 * <Button iconButton pill aria-label='Search'>
 *   <Search />
 * </Button>
 *
 * <Button loading>Submitting...</Button>
 * ```
 */
function Button({
  className,
  variant = 'filled',
  color = 'primary',
  size = 'm',
  asChild = false,
  disabled,
  loading = false,
  children,
  prefixIcon,
  suffixIcon,
  contentContainerClassName,
  iconButton = false,
  pill = false,
  onClick,
  ...props
}: IButtonProps) {
  const Comp = asChild ? Slot : 'button';
  const spinnerTone =
    SPINNER_TONES[variant === 'filled' ? 'inverse' : color === 'danger' ? 'danger' : 'primary'];

  // A loading button stays focusable (so focus is not lost mid-action) but does nothing.
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return (
    <Comp
      data-slot='button'
      className={cn(BUTTON_VARIANTS({ variant, color, size, iconButton, pill }), className)}
      disabled={disabled}
      aria-disabled={disabled || loading || undefined}
      aria-busy={loading || undefined}
      data-disabled={disabled ? '' : undefined}
      onClick={handleClick}
      {...props}
    >
      {loading ? (
        <div
          className={cn(
            'inline-block size-4 shrink-0 animate-spin rounded-full border-[3px] border-transparent',
            '[background:conic-gradient(from_180deg_at_50%_50%,var(--btn-spin-1)_0deg,var(--btn-spin-2)_360deg)_border-box]',
            '[mask:linear-gradient(#000_0_0)_padding-box_exclude,linear-gradient(#000_0_0)]',
            spinnerTone,
          )}
          aria-hidden='true'
        />
      ) : (
        prefixIcon
      )}
      {iconButton ? (
        !loading && children
      ) : (
        <Label2 className={cn(INHERIT_TYPE, 'text-nowrap', contentContainerClassName)}>
          {children}
        </Label2>
      )}

      {suffixIcon}
    </Comp>
  );
}

export { Button, BUTTON_VARIANTS };
