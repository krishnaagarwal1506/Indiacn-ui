import { cva, type VariantProps } from 'class-variance-authority';
import { ComponentProps } from 'react';

import { Label3 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 badge. With no size (UX4G's base, used in its stories) a dot is 8px
 * and a digit or icon box is 18px with 9px digits. Digits grow wider with 4px
 * side padding; icons are 11px. Fully round, with a 2px ring in the page
 * colour. The size modifiers set dot and box together: s 10px, m and l 12px
 * (3.4 gives m and l the same value), with the digit font at half the box.
 * `danger` is UX4G's class name for the error colour.
 */
const BADGE_VARIANTS = cva(
  'inline-flex shrink-0 items-center justify-center rounded-full text-center align-middle leading-none font-bold tracking-normal whitespace-nowrap shadow-[0_0_0_2px_var(--color-neutral-0)] [--badge-dot:0.5rem] [--badge-fs:0.5625rem] [--badge-sz:1.125rem]',
  {
    variants: {
      type: {
        dot: 'size-(--badge-dot) min-h-(--badge-dot) min-w-(--badge-dot) p-0',
        digit: 'h-(--badge-sz) min-w-(--badge-sz) px-1 text-(length:--badge-fs)',
        icon: 'size-(--badge-sz) min-w-(--badge-sz) p-0 text-(length:--badge-fs) [&>svg]:size-[0.6875rem] [&>svg]:shrink-0',
      },
      color: {
        primary: 'bg-primary text-primary-foreground',
        secondary: 'bg-secondary text-secondary-foreground',
        tertiary: 'bg-tertiary text-tertiary-foreground',
        success: 'bg-success text-success-foreground',
        warning: 'bg-warning text-warning-foreground',
        danger: 'bg-error text-error-foreground',
        info: 'bg-info text-info-foreground',
        neutral: 'bg-neutral-200 text-neutral',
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
   */
  label: string;
}

/**
 * A dot, digit or icon badge that marks something else as needing attention
 * (UX4G 3.4 Badge). It is exposed to assistive technology as an image named by
 * `label`; `children` (the digits or the icon) are visual only.
 *
 * - `type`: dot, digit, icon
 * - `color`: primary, secondary, tertiary, success, warning, danger, info, neutral
 * - `size`: s, m, l; omit it for UX4G's base size (8px dot, 18px digit/icon)
 */
function Badge({ className, type, color, size, label, children, ...props }: IBadgeProps) {
  const isDot = type === 'dot' || type === undefined;

  return (
    <Label3
      role='img'
      aria-label={label}
      className={cn(BADGE_VARIANTS({ type, color, size }), className)}
      {...props}
    >
      {isDot ? null : children}
    </Label3>
  );
}

export { Badge, BADGE_VARIANTS };
