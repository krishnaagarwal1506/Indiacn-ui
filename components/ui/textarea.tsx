'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { ChangeEvent, ComponentProps, useCallback, useId, useState } from 'react';

import { Body3 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 textarea: input heights 100 / 145 / 180px (s, m, l), 8px 12px padding,
 * a 1px border at 8px radius on the wrapper. Focus swaps the border for a 2px
 * primary outline, and status colours the border from the -600 step. The
 * counter sits inside the box at the bottom right edge. `m` is the default (the
 * 3.4 base) and steps up to 16px text on narrow screens, as in UX4G's own CSS.
 * The error state sets `aria-invalid` unless you pass it yourself.
 */
const TEXTAREA_VARIANTS = cva(
  'bg-neutral-0 relative flex w-full items-start overflow-hidden rounded-[0.5rem] border text-neutral-900 transition-[color,background-color,border-color] duration-150 focus-within:border-neutral-0! focus-within:outline-2 focus-within:outline-primary-600 has-[textarea:disabled]:pointer-events-none has-[textarea:disabled]:cursor-not-allowed has-[textarea:disabled]:bg-neutral-200 has-[textarea:disabled]:text-neutral/25 has-[textarea:disabled]:select-none dark:has-[textarea:disabled]:bg-neutral/25',
  {
    variants: {
      state: {
        default: 'border-neutral-200 hover:border-neutral-300',
        error: 'border-error-600',
        success: 'border-success-600',
        warning: 'border-warning-600',
      },
    },
    defaultVariants: {
      state: 'default',
    },
  },
);

/* Size lives on the textarea itself, so a `className` height or text size wins. */
const TEXTAREA_INPUT_VARIANTS = cva(
  'min-w-0 flex-1 resize-y bg-transparent px-3 py-2 outline-none placeholder:text-neutral-500',
  {
    variants: {
      size: {
        s: 'h-[6.25rem] text-sm leading-[1.5]',
        m: 'h-[9.0625rem] text-sm leading-[1.5] [@media(max-width:768px)]:text-base [@media(max-width:768px)]:leading-6',
        l: 'h-[11.25rem] text-base leading-[1.5]',
      },
    },
    defaultVariants: {
      size: 'm',
    },
  },
);

type TTextareaSize = NonNullable<VariantProps<typeof TEXTAREA_INPUT_VARIANTS>['size']>;

interface ITextareaProps
  extends Omit<ComponentProps<'textarea'>, 'size'>,
    VariantProps<typeof TEXTAREA_VARIANTS>,
    VariantProps<typeof TEXTAREA_INPUT_VARIANTS> {
  /** Shows a `used / maxLength` counter inside the field's bottom right edge, as UX4G specifies. */
  showCount?: boolean;
  /** Classes for the bordered box rather than the `textarea`. */
  containerClassName?: string;
}

/** Multi-line text field with optional character counter. */
function Textarea({
  className,
  containerClassName,
  size,
  state,
  showCount = false,
  maxLength,
  value,
  defaultValue,
  id,
  onChange,
  'aria-invalid': ariaInvalid = state === 'error' ? true : undefined,
  ...props
}: ITextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const counterId = `${textareaId}-count`;
  const [uncontrolledLength, setUncontrolledLength] = useState(
    () => String(defaultValue ?? '').length,
  );
  const current = value === undefined ? uncontrolledLength : String(value).length;
  const withCount = showCount && maxLength !== undefined;

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLTextAreaElement>) => {
      setUncontrolledLength(e.target.value.length);
      onChange?.(e);
    },
    [onChange],
  );

  return (
    <div className={cn(TEXTAREA_VARIANTS({ state }), containerClassName)}>
      <textarea
        id={textareaId}
        className={cn(TEXTAREA_INPUT_VARIANTS({ size }), className)}
        maxLength={maxLength}
        value={value}
        defaultValue={defaultValue}
        onChange={handleChange}
        aria-describedby={withCount ? counterId : undefined}
        aria-invalid={ariaInvalid}
        {...props}
      />
      {withCount && (
        <Body3
          id={counterId}
          aria-live='polite'
          className='pointer-events-none absolute right-3 bottom-0 leading-normal tracking-normal text-neutral-500 dark:text-neutral-600'
        >
          {current} / {maxLength}
        </Body3>
      )}
    </div>
  );
}

export type { TTextareaSize };

export { Textarea, TEXTAREA_VARIANTS };
