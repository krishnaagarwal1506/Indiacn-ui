'use client';

import { Slot, Slottable } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cloneElement, ComponentProps, isValidElement, MouseEvent, ReactNode } from 'react';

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
 * Icons in a labelled button are 16px at every size, as in 3.4's `.ux4g-btn-*`. Icon buttons are
 * square at the same ladder with 14/16/18/20/24px icons and an 8px radius (`pill` makes any
 * button fully round, as in 3.4's pill stories). Icon sizes sit in `:where()`, so a caller's own
 * `size-*` on the icon wins. Colours use the 3.4 semantic roles through the theme's per-theme
 * tokens (`-hover`, `-stronger`, `-text`, `neutral-subtle`); `dark:` remains only where 3.4's
 * dark value has no token.
 * 3.4 defines filled primary and danger, outline primary, danger and neutral, text primary,
 * danger and neutral, and tonal primary. Filled neutral, tonal danger and tonal neutral are
 * not in 3.4; they follow the same step pattern.
 */
const BUTTON_DEFAULTS = {
  variant: 'filled',
  color: 'primary',
  size: 'm',
  iconButton: false,
  pill: false,
} as const;

/*
 * Focus: the theme ring paired with `outline-hidden`, which keeps a 2px outline in forced-colors
 * mode (Windows High Contrast) where a box-shadow is not drawn. Icon buttons swap the ring for
 * 3.4's own `.ux4g-icon-btn:focus` outline, which forced colors also keeps.
 * Disabled text (`data-disabled:text-*`) has no `dark:` twin to lose to: no colour sets a
 * `dark:text-*`, so disabled wins in both modes.
 */
const BUTTON_VARIANTS = cva(
  'inline-flex cursor-pointer items-center justify-center gap-1 border border-transparent font-medium whitespace-nowrap flex-nowrap transition-[color,background-color,border-color,box-shadow] duration-150 ease-in-out motion-reduce:transition-none focus-visible:shadow-focus-ring focus-visible:outline-hidden aria-busy:cursor-progress disabled:pointer-events-none data-disabled:pointer-events-none [:where(&>svg)]:size-4 [:where(&>svg)]:shrink-0',
  {
    variants: {
      variant: {
        filled:
          'data-disabled:border-neutral-300 data-disabled:bg-neutral-200 data-disabled:text-neutral-900/25 dark:data-disabled:bg-neutral-900/25',
        outline:
          'bg-neutral-0 data-disabled:border-neutral-300 data-disabled:bg-neutral-0 data-disabled:text-neutral-900/25',
        tonal:
          'data-disabled:border-neutral-200 data-disabled:bg-neutral-200 data-disabled:text-neutral-900/25 dark:data-disabled:bg-neutral-900/25',
        text: 'bg-transparent data-disabled:bg-transparent data-disabled:text-neutral-900/25',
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
          'bg-primary-600 text-primary-foreground hover:bg-primary-hover active:bg-primary-stronger',
      },
      {
        // 3.4's `--ux4g-bg-error-strong-hover` is red-700 in both modes (it has no dark
        // override, unlike primary), so hover keeps the raw step instead of `bg-error-hover`.
        variant: 'filled',
        color: 'danger',
        className:
          'bg-error-600 text-error-foreground hover:bg-error-700 active:bg-error-stronger dark:hover:bg-error-200',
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
        className: 'border-error-600 text-error-text hover:bg-error-100 active:bg-error-200',
      },
      {
        variant: 'outline',
        color: 'neutral',
        className:
          'border-neutral-300 text-neutral-900 hover:bg-neutral-subtle active:bg-neutral-subtle data-disabled:border-neutral-200',
      },
      {
        variant: 'tonal',
        color: 'primary',
        className: 'bg-primary-100 text-primary-600 hover:bg-primary-200 active:bg-primary-300',
      },
      {
        variant: 'tonal',
        color: 'danger',
        className: 'bg-error-100 text-error-text hover:bg-error-200 active:bg-error-300',
      },
      {
        variant: 'tonal',
        color: 'neutral',
        className:
          'bg-neutral-subtle text-neutral-900 hover:bg-neutral-300 active:bg-neutral-300 dark:hover:bg-neutral-200 dark:active:bg-neutral-200',
      },
      {
        variant: 'text',
        color: 'primary',
        className: 'text-primary-600 hover:bg-primary-200 active:bg-primary-300',
      },
      {
        variant: 'text',
        color: 'danger',
        className: 'text-error-text hover:bg-error-100 active:bg-error-200',
      },
      {
        variant: 'text',
        color: 'neutral',
        className: 'text-neutral-900 hover:bg-neutral-subtle active:bg-neutral-subtle',
      },

      // Regular button sizes
      {
        iconButton: false,
        size: 'xs',
        className: 'min-h-6 rounded-xs px-3 text-xs/4',
      },
      {
        iconButton: false,
        size: 's',
        className: 'min-h-8 rounded-md px-3 text-sm/4.5',
      },
      {
        iconButton: false,
        size: 'm',
        className: 'min-h-10 rounded-md px-4 text-base/5',
      },
      {
        iconButton: false,
        size: 'l',
        className: 'min-h-12 rounded-md px-5 text-base/5',
      },
      {
        iconButton: false,
        size: 'xl',
        className: 'min-h-14 rounded-md px-5 text-base/5',
      },

      // Icon button sizes: square, 14/16/18/20/24px icon, 8px radius
      {
        iconButton: true,
        size: 'xs',
        className: 'size-6 rounded-md p-0 [:where(&>svg)]:size-3.5',
      },
      {
        iconButton: true,
        size: 's',
        className: 'size-8 rounded-md p-0 [:where(&>svg)]:size-4',
      },
      {
        iconButton: true,
        size: 'm',
        className: 'size-10 rounded-md p-0 [:where(&>svg)]:size-4.5',
      },
      {
        iconButton: true,
        size: 'l',
        className: 'size-12 rounded-md p-0 [:where(&>svg)]:size-5',
      },
      {
        iconButton: true,
        size: 'xl',
        className: 'size-14 rounded-md p-0 [:where(&>svg)]:size-6',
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

    defaultVariants: BUTTON_DEFAULTS,
  },
);

// Spinner colours, 3.4 `spinner-xs` (16px, 3px stroke, one turn per 0.9s, still under reduced
// motion). Filled buttons use `spinner-inverse`: white 25% to white in both modes, as in the
// Spinner. 3.4's dark override of `--ux4g-spinner-light-color-*` sits in `@layer ux4g-semantics`,
// below the `:root` values in `@layer ux4g-components`, so its rendered dark ring stays white.
// `--color-white` does not flip in dark, unlike `--color-neutral-0`. Others use the button colour
// from strong to soft. 3.4 has no neutral spinner colours, so its `spinner-neutral-full` falls
// back to primary, as the neutral story shows.
const SPINNER_TONES = {
  inverse:
    '[--btn-spin-1:color-mix(in_srgb,var(--color-white)_25%,transparent)] [--btn-spin-2:var(--color-white)]',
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
 * - `asChild`: renders onto its single child (e.g. a link), which receives the classes, the
 *   icons and the label, via Radix UI Slot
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
 *
 * <Button asChild>
 *   <Link href='/docs'>Get started</Link>
 * </Button>
 * ```
 */
function Button({
  className,
  variant = BUTTON_DEFAULTS.variant,
  color = BUTTON_DEFAULTS.color,
  size,
  asChild = false,
  disabled,
  loading = false,
  children,
  prefixIcon,
  suffixIcon,
  contentContainerClassName,
  iconButton,
  pill,
  onClick,
  ...props
}: IButtonProps) {
  const Comp = asChild ? Slot : 'button';
  const spinnerTone =
    SPINNER_TONES[variant === 'filled' ? 'inverse' : color === 'danger' ? 'danger' : 'primary'];
  // The element `asChild` renders onto, e.g. a link.
  const child =
    asChild &&
    isValidElement<{ children?: ReactNode; className?: string; onClick?: unknown }>(children)
      ? children
      : null;
  const inert = loading || (asChild && disabled);

  // A loading button stays focusable (so focus is not lost mid-action) but does nothing. A
  // disabled `asChild` element (e.g. a link) has no native `disabled`, so it is blocked here.
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (inert) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  const renderLabel = (content: ReactNode) =>
    iconButton ? (
      !loading && content
    ) : (
      // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- the size variants set the 3.4 button type scale, which the label inherits
      <span className={cn('text-nowrap', contentContainerClassName)}>{content}</span>
    );

  // With `asChild`, Slottable marks the child as the element to render; it keeps its own props
  // and receives the button's classes, with the icons and label placed around its content.
  // Slot would run the child's own `onClick` before ours and join its className unmerged, so
  // both are taken off the child here: the class goes through `cn` below, and the handler is
  // dropped while the button is inert (Slot then uses ours, which blocks the activation).
  const content = child ? (
    <Slottable>
      {cloneElement(
        child,
        { className: undefined, ...(inert && { onClick: undefined }) },
        renderLabel(child.props.children),
      )}
    </Slottable>
  ) : asChild ? (
    <Slottable>{children}</Slottable>
  ) : (
    renderLabel(children)
  );

  return (
    <Comp
      data-slot='button'
      className={cn(
        BUTTON_VARIANTS({ variant, color, size, iconButton, pill }),
        className,
        child?.props.className,
      )}
      disabled={asChild ? undefined : disabled}
      // A disabled link leaves the tab order, as a disabled button does.
      tabIndex={asChild && disabled ? -1 : undefined}
      aria-disabled={disabled || loading || undefined}
      aria-busy={loading || undefined}
      data-disabled={disabled ? '' : undefined}
      onClick={handleClick}
      {...props}
    >
      {loading ? (
        // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- decorative spinner ring, no text
        <span
          data-slot='button-spinner'
          className={cn(
            'inline-block size-4 shrink-0 rounded-full border-[3px] border-transparent motion-safe:animate-[spin_0.9s_linear_infinite]',
            '[background:conic-gradient(from_180deg_at_50%_50%,var(--btn-spin-1)_0deg,var(--btn-spin-2)_360deg)_border-box]',
            '[mask:linear-gradient(#000_0_0)_padding-box_exclude,linear-gradient(#000_0_0)]',
            spinnerTone,
          )}
          aria-hidden='true'
        />
      ) : (
        prefixIcon
      )}
      {content}
      {suffixIcon}
    </Comp>
  );
}

export { Button, BUTTON_VARIANTS };
