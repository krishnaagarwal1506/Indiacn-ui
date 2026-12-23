'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import {
  ChangeEvent,
  ComponentProps,
  ReactNode,
  useCallback,
  useEffect,
  useId,
  useState,
} from 'react';

import { InputMessage } from '@/components/ui/input';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 textarea: input heights 100 / 145 / 180px (s, m, l), 8px 12px padding,
 * a 1px border at 8px radius on the wrapper. Focus swaps the border for a 2px
 * primary outline, and status colours the border from the -600 step. The
 * counter sits inside the box at the bottom right edge. `m` is the default (the
 * 3.4 base) and steps up to 16px text on narrow screens, as in UX4G's own CSS.
 * The error status sets `aria-invalid` unless you pass it yourself. `helpText`
 * renders the shared InputMessage at 12/16, which 3.4 uses at every size.
 *
 * Left out on purpose: `.ux4g-textarea-leading-icon` and `.ux4g-textarea-action-btn`
 * exist in the 3.4 CSS, but no 3.4 story uses them.
 */
const TEXTAREA_VARIANTS = cva(
  'bg-neutral-0 relative flex w-full items-start overflow-hidden rounded-[0.5rem] border text-neutral-900 transition-[color,background-color,border-color] duration-150 focus-within:border-neutral-0! focus-within:outline-2 focus-within:outline-primary-600 has-[textarea:disabled]:pointer-events-none has-[textarea:disabled]:cursor-not-allowed has-[textarea:disabled]:bg-neutral-200 has-[textarea:disabled]:text-neutral/25 has-[textarea:disabled]:select-none dark:has-[textarea:disabled]:bg-neutral/25',
  {
    variants: {
      status: {
        default: 'border-neutral-200 hover:border-neutral-300',
        error: 'border-error-600',
        success: 'border-success-600',
        warning: 'border-warning-600',
      },
    },
    defaultVariants: {
      status: 'default',
    },
  },
);

/* Size lives on the textarea itself, so a `className` height or text size wins. */
const TEXTAREA_INPUT_VARIANTS = cva(
  'min-w-0 flex-1 resize-y bg-transparent px-3 py-2 placeholder:text-neutral-500 focus-visible:outline-hidden',
  {
    variants: {
      size: {
        s: 'h-[6.25rem] text-sm leading-[1.5]',
        m: 'mobile:text-base mobile:leading-6 h-[9.0625rem] text-sm leading-[1.5]',
        l: 'h-[11.25rem] text-base leading-[1.5]',
      },
    },
    defaultVariants: {
      size: 'm',
    },
  },
);

type TTextareaSize = NonNullable<VariantProps<typeof TEXTAREA_INPUT_VARIANTS>['size']>;
type TTextareaStatus = NonNullable<VariantProps<typeof TEXTAREA_VARIANTS>['status']>;

interface ITextareaProps
  extends Omit<ComponentProps<'textarea'>, 'size'>,
    VariantProps<typeof TEXTAREA_VARIANTS>,
    VariantProps<typeof TEXTAREA_INPUT_VARIANTS> {
  /** Shows a `used / maxLength` counter inside the field's bottom right edge, as UX4G specifies. */
  showCount?: boolean;
  /**
   * Helper or validation text under the field, in the colour of `status`. It is
   * linked with `aria-describedby`, alongside any id you pass yourself.
   */
  helpText?: ReactNode;
  /** Classes for the bordered box rather than the `textarea`. */
  containerClassName?: string;
}

/** Multi-line text field with optional helper text and character counter. */
function Textarea({
  className,
  containerClassName,
  size,
  status,
  showCount = false,
  helpText,
  maxLength,
  value,
  defaultValue,
  id,
  onChange,
  'aria-describedby': ariaDescribedby,
  'aria-invalid': ariaInvalid = status === 'error' ? true : undefined,
  ...props
}: ITextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const counterId = `${textareaId}-count`;
  const helpId = `${textareaId}-help`;
  const [uncontrolledLength, setUncontrolledLength] = useState(
    () => String(defaultValue ?? '').length,
  );
  const current = value === undefined ? uncontrolledLength : String(value).length;
  const withCount = showCount && maxLength !== undefined;
  const showHelp = helpText !== undefined && helpText !== null && helpText !== false;
  const describedBy =
    [ariaDescribedby, showHelp && helpId, withCount && counterId].filter(Boolean).join(' ') ||
    undefined;

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLTextAreaElement>) => {
      setUncontrolledLength(e.target.value.length);
      onChange?.(e);
    },
    [onChange],
  );

  // A form reset puts an uncontrolled textarea back to its default text without a
  // change event, so re-read the length once the reset has happened.
  useEffect(() => {
    const textarea = document.getElementById(textareaId) as HTMLTextAreaElement | null;
    const form = textarea?.form;
    if (!form || value !== undefined) return;
    let frame = 0;
    const handleReset = () => {
      frame = requestAnimationFrame(() => setUncontrolledLength(textarea.value.length));
    };
    form.addEventListener('reset', handleReset);
    return () => {
      form.removeEventListener('reset', handleReset);
      cancelAnimationFrame(frame);
    };
  }, [textareaId, value]);

  return (
    <>
      <div className={cn(TEXTAREA_VARIANTS({ status }), containerClassName)}>
        <textarea
          id={textareaId}
          className={cn(TEXTAREA_INPUT_VARIANTS({ size }), className)}
          maxLength={maxLength}
          value={value}
          defaultValue={defaultValue}
          onChange={handleChange}
          aria-describedby={describedBy}
          aria-invalid={ariaInvalid}
          {...props}
        />
        {withCount && (
          // 3.4's counter is not a live region: it is read with the description, and only
          // reaching the limit is announced, below.
          // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- 3.4's 12px counter; a plain span avoids the typography dependency
          <span
            id={counterId}
            className='pointer-events-none absolute right-3 bottom-0 text-xs leading-normal tracking-normal text-neutral-500 dark:text-neutral-600'
          >
            {current} / {maxLength}
          </span>
        )}
        {withCount && (
          <div role='status' className='sr-only'>
            {current >= maxLength ? `Character limit of ${maxLength} reached` : ''}
          </div>
        )}
      </div>
      {showHelp && (
        <InputMessage id={helpId} size='s' status={status ?? 'default'}>
          {helpText}
        </InputMessage>
      )}
    </>
  );
}

export type { TTextareaSize, TTextareaStatus };

export { Textarea, TEXTAREA_VARIANTS };
