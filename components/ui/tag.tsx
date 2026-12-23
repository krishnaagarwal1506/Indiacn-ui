import { cva, type VariantProps } from 'class-variance-authority';
import { ComponentProps } from 'react';

import { Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 tag: 4px 8px padding (size m, UX4G's base rule) or 2px 8px (size s,
 * `ux4g-tag-s`), 4px radius or fully round (pill, `ux4g-radius-full`), 1px
 * border, 4px gap, 12px/16px medium, 16px icons (`ux4g-icon-outlined`).
 * Colours use the per-theme roles: status text is `-text` (800 light, 300
 * dark), the error and info outline border is `-border` (300 / 700), and the
 * neutral tonal fill is `neutral-subtle` (200 / 800). The warning outline and
 * text colours use the secondary ramp (secondary-300 border, secondary-800
 * text), as in 3.4. UX4G keeps that literal secondary-800 in dark, where it is
 * unreadable, so dark uses the status-text step instead (300, our mirrored 600).
 * Dark tonal warning and info sit on the -50 tint, not bg-soft (800): 3.4's
 * pair reads at 3.58 and 4.30:1 there, below AA (checked by check:contrast).
 */
const TAG_VARIANTS = cva(
  'inline-flex w-fit items-center justify-between gap-1 border border-transparent px-2 tracking-normal whitespace-nowrap [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        tonal: '',
        filled: '',
        outline: '',
        text: '',
      },
      color: {
        primary: '',
        success: '',
        warning: '',
        error: '',
        info: '',
        neutral: '',
      },
      size: {
        m: 'py-1',
        s: 'py-0.5',
      },
      shape: {
        rect: 'rounded-[0.25rem]',
        pill: 'rounded-full',
      },
    },
    compoundVariants: [
      { variant: 'tonal', color: 'primary', className: 'bg-primary-100 text-primary' },
      { variant: 'tonal', color: 'success', className: 'bg-success-100 text-success-text' },
      {
        variant: 'tonal',
        color: 'warning',
        className: 'bg-warning-100 text-warning-text dark:bg-warning-50',
      },
      { variant: 'tonal', color: 'error', className: 'bg-error-100 text-error-text' },
      { variant: 'tonal', color: 'info', className: 'bg-info-100 text-info-text dark:bg-info-50' },
      { variant: 'tonal', color: 'neutral', className: 'bg-neutral-subtle text-neutral' },

      { variant: 'filled', color: 'primary', className: 'bg-primary text-primary-foreground' },
      { variant: 'filled', color: 'success', className: 'bg-success text-success-foreground' },
      { variant: 'filled', color: 'warning', className: 'bg-warning text-warning-foreground' },
      { variant: 'filled', color: 'error', className: 'bg-error text-error-foreground' },
      { variant: 'filled', color: 'info', className: 'bg-info text-info-foreground' },
      { variant: 'filled', color: 'neutral', className: 'bg-inverse text-inverse-foreground' },

      { variant: 'outline', color: 'primary', className: 'border-primary-300 text-primary' },
      { variant: 'outline', color: 'success', className: 'border-success text-success-text' },
      {
        variant: 'outline',
        color: 'warning',
        className: 'border-secondary-300 text-secondary-800 dark:text-secondary-600',
      },
      { variant: 'outline', color: 'error', className: 'border-error-border text-error-text' },
      { variant: 'outline', color: 'info', className: 'border-info-border text-info-text' },
      { variant: 'outline', color: 'neutral', className: 'border-neutral-300 text-neutral' },

      { variant: 'text', color: 'primary', className: 'text-primary' },
      { variant: 'text', color: 'success', className: 'text-success-text' },
      {
        variant: 'text',
        color: 'warning',
        className: 'text-secondary-800 dark:text-secondary-600',
      },
      { variant: 'text', color: 'error', className: 'text-error-text' },
      { variant: 'text', color: 'info', className: 'text-info-text' },
      { variant: 'text', color: 'neutral', className: 'text-neutral' },
    ],
    defaultVariants: {
      variant: 'tonal',
      color: 'primary',
      size: 'm',
      shape: 'rect',
    },
  },
);

interface ITagProps
  extends Omit<ComponentProps<'span'>, 'color'>,
    VariantProps<typeof TAG_VARIANTS> {}

/**
 * A small label for categorising or marking content (UX4G 3.4 Tag).
 *
 * - `variant`: tonal, filled, outline, text
 * - `color`: primary, success, warning, error, info, neutral
 *
 * - `size`: m (default, 4px 8px) or s (2px 8px, UX4G's `tag-s`)
 * - `shape`: rect (default, 4px radius) or pill. The text variant has no fill or
 *   border, so its shape does not show.
 */
function Tag({ className, variant, color, size, shape, children, ...props }: ITagProps) {
  // `??` rather than default parameters, so an explicit null also falls back:
  // cva treats null as "no class", which would leave the tag unstyled.
  const variants = {
    variant: variant ?? 'tonal',
    color: color ?? 'primary',
    size: size ?? 'm',
    shape: shape ?? 'rect',
  } as const;

  return (
    <Label2 className={cn(TAG_VARIANTS(variants), className)} {...props}>
      {children}
    </Label2>
  );
}

export { Tag, TAG_VARIANTS };
