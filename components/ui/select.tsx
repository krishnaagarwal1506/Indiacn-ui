import { cva, type VariantProps } from 'class-variance-authority';
import { ChevronDown } from 'lucide-react';
import { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 form select (`ux4g-form-select`): a styled native `select`. Heights 36 / 40 / 48px
 * (s, m, l), 13 / 14 / 16px text, 8 / 12 / 16px left padding, 8px radius (12px at l), a 1px
 * neutral-200 border (neutral-300 on hover). Focus turns the border primary and adds a 1px
 * primary ring. The caret is 16 / 18 / 22px, 8px from the right edge (12px at l). At 768px
 * wide and below, m is 48px tall.
 *
 * Departures from 3.4:
 * - `status` is not in 3.4's form select. It uses the Input border colours, so a select can
 *   show validation next to other fields.
 * - The right padding is a little wider than 3.4's, whose text runs under the caret at s.
 * - The caret is an icon in the text colour, not a fixed #171717 image, so it shows in dark.
 * - Disabled looks like a disabled Input, without 3.4's extra 0.7 opacity.
 */
const SELECT_VARIANTS = cva(
  'peer bg-neutral-0 text-neutral block w-full cursor-pointer appearance-none truncate border font-normal transition-[border-color,box-shadow,background-color] duration-150 ease-in-out focus:border-(color:--select-focus) focus:shadow-[0_0_0_1px_var(--select-focus)] focus:outline-hidden disabled:cursor-not-allowed disabled:border-neutral-200 disabled:bg-neutral-200 disabled:text-neutral/25 disabled:opacity-100 motion-reduce:transition-none dark:disabled:bg-neutral/25',
  {
    variants: {
      size: {
        s: 'h-9 rounded-[0.5rem] pr-7 pl-2 text-[0.8125rem] leading-[1.125rem]',
        m: 'mobile:h-12 h-10 rounded-[0.5rem] pr-8 pl-3 text-sm leading-5',
        l: 'h-12 rounded-[0.75rem] pr-10 pl-4 text-base leading-6',
      },
      status: {
        default:
          'border-neutral-200 [--select-focus:var(--color-primary-600)] hover:border-neutral-300',
        error: 'border-error-600 [--select-focus:var(--color-error-600)]',
        success: 'border-success-600 [--select-focus:var(--color-success-600)]',
        warning: 'border-warning-600 [--select-focus:var(--color-warning-600)]',
      },
    },
    defaultVariants: { size: 'm', status: 'default' },
  },
);

const CARET_CLASSES = {
  s: 'right-2 size-4',
  m: 'right-2 size-[1.125rem]',
  l: 'right-3 size-[1.375rem]',
} as const;

type TSelectSize = NonNullable<VariantProps<typeof SELECT_VARIANTS>['size']>;
type TSelectStatus = NonNullable<VariantProps<typeof SELECT_VARIANTS>['status']>;

interface ISelectProps
  extends Omit<ComponentProps<'select'>, 'size' | 'multiple'>,
    VariantProps<typeof SELECT_VARIANTS> {
  /**
   * Text shown until something is chosen. It cannot be chosen itself, and with `required` the
   * form does not submit while it shows.
   */
  placeholder?: string;
  /** Classes for the wrapper rather than the `select`. */
  containerClassName?: string;
}

/**
 * A native `select` in the UX4G 3.4 look. Put `option` and `optgroup` elements inside. For
 * icons, removable chips or multiple choice use `Dropdown` with `trigger='select'`; to type
 * and filter use `Combobox`.
 */
function Select({
  className,
  containerClassName,
  size,
  status,
  placeholder,
  value,
  defaultValue,
  children,
  'aria-invalid': ariaInvalid = status === 'error' ? true : undefined,
  ...props
}: ISelectProps) {
  // Without this a browser skips the disabled placeholder and picks the first real option.
  const initial =
    value === undefined && placeholder !== undefined ? (defaultValue ?? '') : defaultValue;

  return (
    <div data-slot='select' className={cn('relative w-full', containerClassName)}>
      <select
        className={cn(SELECT_VARIANTS({ size, status }), className)}
        value={value}
        defaultValue={initial}
        aria-invalid={ariaInvalid}
        {...props}
      >
        {placeholder !== undefined && (
          <option value='' disabled hidden>
            {placeholder}
          </option>
        )}
        {children}
      </select>
      <ChevronDown
        aria-hidden
        className={cn(
          'text-neutral peer-disabled:text-neutral/25 pointer-events-none absolute top-1/2 -translate-y-1/2',
          CARET_CLASSES[size ?? 'm'],
        )}
      />
    </div>
  );
}

export type { ISelectProps, TSelectSize, TSelectStatus };

export { Select, SELECT_VARIANTS };
