import { cva, type VariantProps } from 'class-variance-authority';
import { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 badge. With no size (UX4G's base, used in its stories) a dot is 8px
 * and a digit or icon box is 18px with 9px digits. Digits grow wider with 4px
 * side padding; icons are 11px. Fully round, with a 2px ring in the page
 * colour. The size modifiers set dot and box together: s 10px, m and l 12px
 * (3.4 gives m and l the same value), with the digit font at half the box.
 * `danger` is UX4G's class name for the error colour; `error` is accepted too,
 * so Badge and Tag share a colour name. Both render the same.
 */
const BADGE_VARIANTS = cva(
  'inline-flex shrink-0 items-center justify-center rounded-full text-center align-middle leading-none font-bold tracking-normal whitespace-nowrap shadow-[0_0_0_2px_var(--color-neutral-0)] [--badge-dot:0.5rem] [--badge-fs:0.5625rem] [--badge-sz:1.125rem]',
  {
    variants: {
      type: {
        dot: 'size-(--badge-dot) min-h-(--badge-dot) min-w-(--badge-dot) p-0',
        // leading-none follows the font size on purpose: tailwind-merge drops a
        // line-height that comes before a font-size utility.
        digit: 'h-(--badge-sz) min-w-(--badge-sz) px-1 text-(length:--badge-fs) leading-none',
        icon: 'size-(--badge-sz) min-w-(--badge-sz) p-0 text-(length:--badge-fs) leading-none [&>svg]:size-[0.6875rem] [&>svg]:shrink-0',
      },
      color: {
        primary: 'bg-primary text-primary-foreground',
        secondary: 'bg-secondary text-secondary-foreground',
        tertiary: 'bg-tertiary text-tertiary-foreground',
        success: 'bg-success text-success-foreground',
        warning: 'bg-warning text-warning-foreground',
        danger: 'bg-error text-error-foreground',
        error: 'bg-error text-error-foreground',
        info: 'bg-info text-info-foreground',
        neutral: 'bg-neutral-subtle text-neutral',
      },
      size: {
        s: '[--badge-dot:0.625rem] [--badge-fs:0.3125rem] [--badge-sz:0.625rem]',
        m: '[--badge-dot:0.75rem] [--badge-fs:0.375rem] [--badge-sz:0.75rem]',
        l: '[--badge-dot:0.75rem] [--badge-fs:0.375rem] [--badge-sz:0.75rem]',
      },
    },
    defaultVariants: {
      type: 'dot',
      color: 'primary',
    },
  },
);

interface IBadgeProps
  extends Omit<ComponentProps<'span'>, 'color'>,
    VariantProps<typeof BADGE_VARIANTS> {
  /**
   * Accessible name. A badge has no readable text of its own, so say what it
   * means, including the number for a digit badge (for example "3 unread messages").
   * Omit it only when the badge is decorative, because nearby text already says
   * the same thing: the badge is then hidden from assistive technology.
   */
  label?: string;
}

/**
 * A dot, digit or icon badge that marks something else as needing attention
 * (UX4G 3.4 Badge). With a `label` it is exposed to assistive technology as an
 * image of that name; without one it is decorative and `aria-hidden`.
 * `children` (the digits or the icon) are visual only.
 *
 * - `type`: dot, digit, icon
 * - `color`: primary, secondary, tertiary, success, warning, danger (or error),
 *   info, neutral
 * - `size`: s, m, l; omit it for UX4G's base size (8px dot, 18px digit/icon)
 */
function Badge({ className, type, color, size, label, children, ...props }: IBadgeProps) {
  // `?? ` rather than a default parameter, so an explicit null also falls back
  // instead of dropping every type or colour class.
  const resolvedType = type ?? 'dot';
  const isDot = resolvedType === 'dot';
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };

  return (
    // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- the badge sets its own 3.4 type (bold, half the box size); a typography component would be overridden entirely
    <span
      {...a11y}
      className={cn(
        BADGE_VARIANTS({ type: resolvedType, color: color ?? 'primary', size }),
        className,
      )}
      {...props}
    >
      {isDot ? null : children}
    </span>
  );
}

export { Badge, BADGE_VARIANTS };
