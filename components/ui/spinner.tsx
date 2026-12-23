import { cva, type VariantProps } from 'class-variance-authority';
import { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 spinner: a ring that rotates once every 0.9s (no rotation under reduced motion).
 * The ring is a conic gradient from `--spin-1` to `--spin-2`, cut to a stroke with a mask.
 * - full: the whole ring; split: three quarters (0 to 270deg); partial: one quarter (0 to 90deg).
 * - sizes: xs 16, s 20 (stroke 3px), m 24, l 32, xl 40 (stroke 4px).
 * Colours follow 3.4 `--ux4g-spinner-*-color-1/2`: strong to soft of the colour. Inverse is white
 * 25% to white in both modes: 3.4's dark override sits in a lower cascade layer than its `:root`
 * values, so the rendered ring stays white in dark mode too. `--color-white` does not flip in dark,
 * unlike `--color-neutral-0`. 3.4 defines no neutral spinner, so there is no `neutral` colour.
 * Button uses this ring for its loading state, so there is one spinner implementation.
 */
const SPINNER_VARIANTS = cva(
  [
    'relative box-border inline-block rounded-full align-middle',
    'border-transparent motion-safe:animate-[spin_0.9s_linear_infinite]',
    '[mask:linear-gradient(#000_0_0)_padding-box_exclude,linear-gradient(#000_0_0)]',
  ],
  {
    variants: {
      variant: {
        full: '[background:conic-gradient(from_180deg_at_50%_50%,var(--spin-1)_0deg,var(--spin-2)_360deg)_border-box]',
        partial:
          '[background:conic-gradient(from_180deg_at_50%_50%,var(--spin-1)_0deg,var(--spin-2)_90deg,transparent_90deg,transparent_360deg)_border-box]',
        split:
          '[background:conic-gradient(from_180deg_at_50%_50%,var(--spin-1)_0deg,var(--spin-2)_270deg,transparent_270deg,transparent_360deg)_border-box]',
      },
      color: {
        primary: '[--spin-1:var(--color-primary-600)] [--spin-2:var(--color-primary-100)]',
        danger: '[--spin-1:var(--color-error-600)] [--spin-2:var(--color-error-100)]',
        inverse:
          '[--spin-1:color-mix(in_srgb,var(--color-white)_25%,transparent)] [--spin-2:var(--color-white)]',
      },
      size: {
        xs: 'size-4 border-[3px]',
        s: 'size-5 border-[3px]',
        m: 'size-6 border-4',
        l: 'size-8 border-4',
        xl: 'size-10 border-4',
      },
    },
    defaultVariants: {
      variant: 'full',
      color: 'primary',
      size: 'm',
    },
  },
);

interface ISpinnerProps
  extends Omit<ComponentProps<'span'>, 'children' | 'color'>,
    VariantProps<typeof SPINNER_VARIANTS> {
  /** Screen reader text. Ignored when `decorative`. */
  label?: string;
  /**
   * Hide the spinner from assistive technology (`aria-hidden`, no `role="status"`, no label). Use
   * it when something else already reports the wait, e.g. a parent with `aria-busy` or a button's
   * own loading state.
   */
  decorative?: boolean;
}

/**
 * A loading spinner component for indicating async operations.
 * Matches the UX4G 3.4 Spinner specification.
 *
 * Supports:
 * - Styles (`variant`): full, partial, split
 * - Colours (`color`): primary, danger, inverse
 * - Five sizes: xs, s, m, l, xl (16, 20, 24, 32, 40px)
 * - `role="status"` with a screen reader label, or `decorative` (aria-hidden)
 *
 * A status region that already holds its text when it mounts is often not announced. To have the
 * wait read out, mount the spinner inside a live region that is already on the page, or mark the
 * busy container `aria-busy` and use a `decorative` spinner.
 */
function Spinner({
  className,
  variant,
  color,
  size,
  label = 'Loading...',
  decorative = false,
  ...props
}: ISpinnerProps) {
  // A span, so the spinner is valid phrasing content inside a button or a line of text.
  return (
    // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- the ring is a graphic; its only text is the sr-only label
    <span
      data-slot='spinner'
      role={decorative ? undefined : 'status'}
      aria-hidden={decorative || undefined}
      className={cn(SPINNER_VARIANTS({ variant, color, size }), className)}
      {...props}
    >
      {decorative ? null : (
        // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- screen-reader-only label, never shown
        <span className='sr-only'>{label}</span>
      )}
    </span>
  );
}

export { Spinner, SPINNER_VARIANTS };
