import { cva, type VariantProps } from 'class-variance-authority';
import { ComponentProps } from 'react';

import { Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 tag-s: 2px 8px padding, 4px radius, 1px border, 4px gap, 12px/16px
 * medium; icons are 11px (ux4g-icon-outlined, fs-11). UX4G has this one size only. The warning colour outlines and text use
 * the secondary ramp (secondary-300 border, secondary-800 text), as in 3.4.
 */
const TAG_VARIANTS = cva(
  'inline-flex w-fit items-center justify-between gap-1 rounded-[0.25rem] border border-transparent px-2 py-0.5 tracking-normal whitespace-nowrap [&_svg]:size-[0.6875rem] [&_svg]:shrink-0',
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
    },
    compoundVariants: [
      { variant: 'tonal', color: 'primary', className: 'bg-primary-100 text-primary' },
      { variant: 'tonal', color: 'success', className: 'bg-success-100 text-success-800' },
      { variant: 'tonal', color: 'warning', className: 'bg-warning-100 text-warning-800' },
      { variant: 'tonal', color: 'error', className: 'bg-error-100 text-error-800' },
      { variant: 'tonal', color: 'info', className: 'bg-info-100 text-info-800' },
      { variant: 'tonal', color: 'neutral', className: 'bg-neutral-200 text-neutral' },

      { variant: 'filled', color: 'primary', className: 'bg-primary text-primary-foreground' },
      { variant: 'filled', color: 'success', className: 'bg-success text-success-foreground' },
      { variant: 'filled', color: 'warning', className: 'bg-warning text-warning-foreground' },
      { variant: 'filled', color: 'error', className: 'bg-error text-error-foreground' },
      { variant: 'filled', color: 'info', className: 'bg-info text-info-foreground' },
      { variant: 'filled', color: 'neutral', className: 'bg-inverse text-inverse-foreground' },

      { variant: 'outline', color: 'primary', className: 'border-primary-300 text-primary' },
      { variant: 'outline', color: 'success', className: 'border-success text-success-800' },
      {
        variant: 'outline',
        color: 'warning',
        className: 'border-secondary-300 text-secondary-800',
      },
      { variant: 'outline', color: 'error', className: 'border-error-300 text-error-800' },
      { variant: 'outline', color: 'info', className: 'border-info-300 text-info-800' },
      { variant: 'outline', color: 'neutral', className: 'border-neutral-300 text-neutral' },

      { variant: 'text', color: 'primary', className: 'text-primary' },
      { variant: 'text', color: 'success', className: 'text-success-800' },
      { variant: 'text', color: 'warning', className: 'text-secondary-800' },
      { variant: 'text', color: 'error', className: 'text-error-800' },
      { variant: 'text', color: 'info', className: 'text-info-800' },
      { variant: 'text', color: 'neutral', className: 'text-neutral' },
    ],
    defaultVariants: {
      variant: 'tonal',
      color: 'primary',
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
 * There is one size, matching UX4G's `tag-s`.
 */
function Tag({ className, variant, color, children, ...props }: ITagProps) {
  return (
    <Label2 className={cn(TAG_VARIANTS({ variant, color }), className)} {...props}>
      {children}
    </Label2>
  );
}

export { Tag, TAG_VARIANTS };
