'use client';

import * as SliderPrimitive from '@radix-ui/react-slider';
import { cva, type VariantProps } from 'class-variance-authority';
import {
  ChangeEvent,
  ComponentProps,
  createContext,
  KeyboardEvent,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
} from 'react';

import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 slider (ux4g-slider). The stories set ux4g-slider-s or ux4g-slider-m;
 * small is the default. Small: a 4px track and a 16px thumb. Medium: a 6px track
 * and a 20px thumb. The range is primary, and the thumb a neutral-0 disc. Dragging
 * gives the thumb a primary border and a 4px primary-100 ring (3.4's own ring).
 * Two deliberate departures from 3.4, for WCAG 2.1 AA (SC 1.4.11):
 * - The unfilled track is #737373 (neutral-500 light, neutral-400 dark) instead of
 *   3.4's neutral-subtle (1.27:1 on the page), and the thumb border is neutral-500
 *   instead of neutral-200. neutral-500 is the lightest step that outlines a control
 *   (see docs/theming.md); the dark track stays one step darker so the primary range
 *   still stands out from it. `check:contrast` holds these pairs.
 * - Keyboard focus uses the shared focus ring (shadow-focus-ring with outline-hidden,
 *   so forced-colors mode keeps an outline). 3.4's primary-100 ring is 1.3:1.
 * UX4G's CSS defines the sizes again inside @media (max-width: 768px): small takes
 * the medium label, value, description, step label and input metrics, and medium's
 * track drops to 4px. Small keeps its 16px thumb and 4px track there, because 3.4's
 * base small rule (.ux4g-slider:not(.ux4g-slider-m)) outranks its media rule; that
 * is what the stories render. The `mobile:` classes below copy that.
 * The thumb's centre reaches the ends of the track, as in 3.4: Radix keeps thumbs inside
 * its root, so the root is wider than the track by one thumb (half on each side).
 * The slider is as tall as its track and the thumb overflows it, as in 3.4, so the
 * 8px field gap is measured from the track; in a field the slider keeps 3.4's 24px
 * bottom margin.
 * Field text, small / medium: label 12/16 and 14/18 (500), value 12/16 and 14/20
 * (600), description 12/16 and 14/20 with a 16px icon, step labels 11/14 and 12/16.
 * Step marks sit 4px under the track on a 1px, 4px tall neutral-500 tick; marks
 * inside the selected range turn primary.
 * Dark, as 3.4's [data-mode=dark]: description and step label text neutral-600
 * (3.4's tertiary #d9d9d9); the required marker is the error icon role (3.4 keeps
 * the light red).
 */
const SLIDER_VARIANTS = cva('w-full', {
  variants: {
    size: {
      s: '[--slider-thumb:1rem] [--slider-track:0.25rem]',
      m: '[--slider-thumb:1.25rem] [--slider-track:0.375rem] mobile:[--slider-track:0.25rem]',
    },
  },
  defaultVariants: {
    size: 's',
  },
});

const LABEL_VARIANTS = cva(
  'inline-flex items-center gap-1 font-medium tracking-normal text-neutral-700',
  {
    variants: {
      size: {
        s: 'text-xs leading-4 mobile:text-sm mobile:leading-[18px]',
        m: 'text-sm leading-[18px]',
      },
    },
    defaultVariants: { size: 's' },
  },
);

const LABEL_ICON_VARIANTS = cva(
  'inline-flex shrink-0 cursor-help items-center justify-center text-neutral-700 [&>svg]:size-full',
  {
    variants: {
      size: {
        s: 'size-3.5 mobile:size-4',
        m: 'size-4',
      },
    },
    defaultVariants: { size: 's' },
  },
);

const VALUE_VARIANTS = cva(
  'inline-flex items-center gap-1 text-end font-semibold tracking-normal text-neutral-900',
  {
    variants: {
      size: {
        s: 'text-xs leading-4 mobile:text-sm mobile:leading-5',
        m: 'text-sm leading-5',
      },
    },
    defaultVariants: { size: 's' },
  },
);

const DESCRIPTION_VARIANTS = cva(
  'flex items-center gap-1 font-normal tracking-normal text-neutral-500 dark:text-neutral-600',
  {
    variants: {
      size: {
        s: 'text-xs leading-4 mobile:text-sm mobile:leading-5',
        m: 'text-sm leading-5',
      },
    },
    defaultVariants: { size: 's' },
  },
);

const STEP_LABEL_VARIANTS = cva('font-medium tracking-normal', {
  variants: {
    size: {
      s: 'text-[0.6875rem] leading-[0.875rem] mobile:text-xs mobile:leading-4',
      m: 'text-xs leading-4',
    },
  },
  defaultVariants: { size: 's' },
});

/** Min and max boxes, as UX4G's range-box: 32px (36px small on narrow screens, and medium) tall. */
const RANGE_INPUT_CONTAINER = {
  s: 'h-8 w-auto min-w-10 justify-center mobile:h-9 mobile:min-w-[3.25rem] mobile:text-base mobile:leading-6',
  m: 'h-9 w-auto min-w-[3.25rem] justify-center text-base leading-6',
} as const;

/** Default label format. Hoisted so it is not a new reference each render. */
const asPercent = (value: number) => `${value}%`;

/** Number of decimal places in a number, so step values print without float noise. */
const decimalsOf = (value: number) => (String(value).split('.')[1] ?? '').length;

/** Rounds `value` to the nearest step from `min`, at the precision of `min` and `step`. */
function snapToStep(value: number, min: number, step: number) {
  const precision = Math.max(decimalsOf(min), decimalsOf(step));
  return Number((Math.round((value - min) / step) * step + min).toFixed(precision));
}

/** Radix's names for the thumbs of a range: "Minimum" and "Maximum", or "Value 2 of 3". */
function thumbRole(index: number, count: number) {
  if (count === 2) return index === 0 ? 'Minimum' : 'Maximum';
  if (count > 2) return `Value ${index + 1} of ${count}`;
  return undefined;
}

type TSliderSize = NonNullable<VariantProps<typeof SLIDER_VARIANTS>['size']>;

interface ISliderFieldContext {
  size: TSliderSize | undefined;
  labelId: string;
  disabled: boolean | undefined;
  values: number[];
  setValues: (values: number[]) => void;
  min: number;
  max: number;
  step: number;
  formatValue: (value: number) => string;
  descriptionId: string | undefined;
  setDescriptionId: (id: string | undefined) => void;
}

const SLIDER_FIELD_CONTEXT = createContext<ISliderFieldContext | null>(null);

function useRequiredField(component: string) {
  const field = useContext(SLIDER_FIELD_CONTEXT);
  if (!field) throw new Error(`${component} must be used inside a SliderField`);
  return field;
}

/** Controlled or uncontrolled list of thumb values. */
function useSliderValues(
  value: number[] | undefined,
  defaultValue: number[] | undefined,
  onValueChange: ((value: number[]) => void) | undefined,
  min: number,
) {
  const [internal, setInternal] = useState<number[]>(defaultValue ?? [min]);
  const current = value ?? internal;
  const setValues = useCallback(
    (next: number[]) => {
      if (value === undefined) setInternal(next);
      onValueChange?.(next);
    },
    [value, onValueChange],
  );

  return [current, setValues] as const;
}

interface ISliderFieldProps
  extends Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'>,
    VariantProps<typeof SLIDER_VARIANTS> {
  /** Controlled thumb values. One entry for a single slider, two for a range. */
  value?: number[];
  /** Initial thumb values when uncontrolled. */
  defaultValue?: number[];
  /** Fires with the new values when the slider or a range input changes them. */
  onValueChange?: (value: number[]) => void;
  /** Lowest value. Set it here, not on the `Slider` inside. */
  min?: number;
  /** Highest value. Set it here, not on the `Slider` inside. */
  max?: number;
  /** Increment. Set it here, not on the `Slider` inside. */
  step?: number;
  /** Formats a value for the value badge, labels and the thumbs' spoken value. Defaults to appending `%`. */
  formatValue?: (value: number) => string;
  /** Disables the slider inside. */
  disabled?: boolean;
}

/**
 * Layout and shared state for a slider with its label row, value badge, description and
 * min and max inputs. The field holds the values, so the `Slider`, `SliderValue` and
 * `SliderInputs` inside stay in step; give `value` or `defaultValue` to the field.
 */
function SliderField({
  className,
  size,
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  formatValue = asPercent,
  disabled,
  ...props
}: ISliderFieldProps) {
  const labelId = useId();
  const [values, setValues] = useSliderValues(value, defaultValue, onValueChange, min);
  const [descriptionId, setDescriptionId] = useState<string | undefined>();
  const context = useMemo(
    () => ({
      size: size ?? undefined,
      labelId,
      disabled,
      values,
      setValues,
      min,
      max,
      step,
      formatValue,
      descriptionId,
      setDescriptionId,
    }),
    [size, labelId, disabled, values, setValues, min, max, step, formatValue, descriptionId],
  );

  return (
    <SLIDER_FIELD_CONTEXT.Provider value={context}>
      <div
        data-disabled={disabled ? '' : undefined}
        className={cn('flex w-full max-w-full flex-col gap-2', className)}
        {...props}
      />
    </SLIDER_FIELD_CONTEXT.Provider>
  );
}

/** Row above the slider: holds `SliderLabel` at the start and `SliderValue` at the end. */
function SliderHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('flex items-center justify-between gap-2', className)} {...props} />;
}

interface ISliderLabelProps extends Omit<ComponentProps<'span'>, 'id'> {
  /** Shows the required marker after the label. Visual only: a slider always holds a value. */
  required?: boolean;
  /** Icon shown after the label text, such as an info icon. Decorative, so give it a `title` for a hint. */
  icon?: ReactNode;
}

/** Name of the slider. The thumbs and boxes inside the field are named by it through `aria-labelledby`. */
function SliderLabel({ className, required, icon, children, ...props }: ISliderLabelProps) {
  const field = useContext(SLIDER_FIELD_CONTEXT);
  const size = field?.size ?? 's';

  return (
    // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- the size variants set the 3.4 label type, which no typography component matches
    <span id={field?.labelId} className={cn(LABEL_VARIANTS({ size }), className)} {...props}>
      {children}
      {required && (
        // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- decorative marker inside the label; it inherits the label's type
        <span aria-hidden className='text-error-icon'>
          *
        </span>
      )}
      {icon && (
        // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- icon box, no text
        <span aria-hidden className={LABEL_ICON_VARIANTS({ size })}>
          {icon}
        </span>
      )}
    </span>
  );
}

/**
 * Current value as text, formatted by the field. Put it in the `SliderHeader` for a
 * single slider. For a range it is a row with the minimum at the start and the maximum
 * at the end, as UX4G's range row: put it between the `SliderHeader` and the `Slider`.
 */
function SliderValue({ className, ...props }: ComponentProps<'div'>) {
  const field = useRequiredField('SliderValue');
  const isRange = field.values.length > 1;

  return (
    <div
      className={cn(
        VALUE_VARIANTS({ size: field.size }),
        isRange && 'flex w-full justify-between',
        className,
      )}
      {...props}
    >
      {field.values.map((current, index) => (
        // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- inherits the value type set by VALUE_VARIANTS
        <span key={index}>{field.formatValue(current)}</span>
      ))}
    </div>
  );
}

interface ISliderDescriptionProps extends Omit<ComponentProps<'p'>, 'id'> {
  /** Icon shown before the text. */
  icon?: ReactNode;
}

/** Help text under the slider, linked to every thumb with `aria-describedby`. */
function SliderDescription({ className, icon, children, ...props }: ISliderDescriptionProps) {
  const field = useRequiredField('SliderDescription');
  const generatedId = useId();
  const setDescriptionId = field.setDescriptionId;

  useEffect(() => {
    setDescriptionId(generatedId);
    return () => setDescriptionId(undefined);
  }, [generatedId, setDescriptionId]);

  return (
    // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- the size variants set the 3.4 description type, which no typography component matches
    <p
      id={generatedId}
      className={cn(DESCRIPTION_VARIANTS({ size: field.size }), className)}
      {...props}
    >
      {icon && (
        // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- icon box, no text
        <span aria-hidden className='inline-flex size-4 shrink-0 items-center [&>svg]:size-full'>
          {icon}
        </span>
      )}
      {children}
    </p>
  );
}

interface ISliderRangeInputProps {
  index: number;
  label: string;
}

/**
 * One editable box. Takes digits (plus a minus sign or decimal point when the bounds or
 * step need one); Enter or blur commits the value, snapped to the step and clamped
 * between its neighbours.
 */
function SliderRangeInput({ index, label }: ISliderRangeInputProps) {
  const field = useRequiredField('SliderInputs');
  const inputId = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const { values, setValues, min, max, step } = field;
  const current = values[index];
  const text = draft ?? String(current);
  const allowNegative = min < 0;
  const allowDecimal = decimalsOf(step) > 0 || decimalsOf(min) > 0;
  const widest = Math.max(String(min).length, String(max).length);

  const commit = () => {
    if (draft === null) return;
    const parsed = Number.parseFloat(draft);
    const lower = index === 0 ? min : values[index - 1];
    const upper = index === values.length - 1 ? max : values[index + 1];
    const snapped = Number.isNaN(parsed) ? current : snapToStep(parsed, min, step);
    const next = Math.min(upper, Math.max(lower, snapped));
    setDraft(null);
    if (next !== current) setValues(values.map((entry, i) => (i === index ? next : entry)));
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    let next = event.target.value.replace(allowDecimal ? /[^\d.-]/g : /[^\d-]/g, '');
    // A minus sign only at the start, and only when the bounds go below zero.
    next =
      allowNegative && next.startsWith('-') ? `-${next.replace(/-/g, '')}` : next.replace(/-/g, '');
    // One decimal point at most.
    const [whole, ...fraction] = next.split('.');
    setDraft(fraction.length > 0 ? `${whole}.${fraction.join('')}` : whole);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    event.currentTarget.blur();
  };

  return (
    <Input
      id={inputId}
      size='s'
      inputMode={allowDecimal ? 'decimal' : 'numeric'}
      aria-label={label}
      aria-labelledby={`${field.labelId} ${inputId}`}
      aria-describedby={field.descriptionId}
      disabled={field.disabled}
      value={text}
      onChange={handleChange}
      onBlur={commit}
      onKeyDown={handleKeyDown}
      style={{ width: `${Math.max(widest, text.length)}ch` }}
      className='flex-none text-center'
      containerClassName={cn(RANGE_INPUT_CONTAINER[field.size ?? 's'], 'hover:border-neutral-500')}
    />
  );
}

/**
 * Editable boxes for the value: one for a single slider, minimum and maximum for a range.
 * A typed value is snapped to the step and clamped to the bounds (and to the other thumb).
 */
function SliderInputs({ className, ...props }: ComponentProps<'div'>) {
  const field = useRequiredField('SliderInputs');
  const isRange = field.values.length > 1;

  return (
    <div className={cn('flex items-center justify-between gap-2', className)} {...props}>
      {field.values.map((_, index) => (
        <SliderRangeInput
          key={index}
          index={index}
          label={isRange ? `${thumbRole(index, field.values.length)} value` : 'Value'}
        />
      ))}
    </div>
  );
}

interface ISliderProps
  extends Omit<ComponentProps<typeof SliderPrimitive.Root>, 'children'>,
    VariantProps<typeof SLIDER_VARIANTS> {
  /** Shows each thumb's value beneath the track. */
  showLabels?: boolean;
  /** Shows a tick and number under the track at every `step`. Use a coarse `step`. */
  showSteps?: boolean;
  /** Formats a value for its label and for the thumb's spoken value (`aria-valuetext`). */
  formatValue?: (value: number) => string;
}

/**
 * Single or range slider, built on Radix so dragging, touch and keyboard
 * behaviour are not reimplemented.
 *
 * Pass two values for a range. Name the slider with `aria-label` or
 * `aria-labelledby` (a `SliderField` does this with its `SliderLabel`); the name
 * goes on every thumb, and a range's thumbs add "Minimum" and "Maximum". Each
 * thumb speaks its value through `formatValue` (`aria-valuetext`), so "₹50,000"
 * is read rather than "50000". Inside a `SliderField` the field owns the values,
 * bounds, size and formatter.
 */
function Slider({
  className,
  size,
  showLabels = false,
  showSteps = false,
  formatValue: formatValueProp,
  value,
  defaultValue,
  onValueChange,
  min: minProp = 0,
  max: maxProp = 100,
  step: stepProp = 1,
  disabled: disabledProp,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ...props
}: ISliderProps) {
  const field = useContext(SLIDER_FIELD_CONTEXT);
  const baseId = useId();
  const own = useSliderValues(value, defaultValue, onValueChange, minProp);
  const [values, setValues] = field ? [field.values, field.setValues] : own;
  const min = field ? field.min : minProp;
  const max = field ? field.max : maxProp;
  const step = field ? field.step : stepProp;
  const resolvedSize = field?.size ?? size ?? 's';
  const formatValue = formatValueProp ?? field?.formatValue ?? asPercent;
  const disabled = disabledProp ?? field?.disabled;
  const labelledBy = ariaLabelledBy ?? (ariaLabel ? undefined : field?.labelId);

  const marks = useMemo(() => {
    if (!showSteps || step <= 0 || max <= min) return [];
    const count = Math.floor((max - min) / step + 1e-9);
    return Array.from({ length: count + 1 }, (_, i) => snapToStep(min + i * step, min, step));
  }, [showSteps, min, max, step]);

  return (
    <div
      className={cn(
        SLIDER_VARIANTS({ size: resolvedSize }),
        // Standalone, leave room for the thumb that overflows the track.
        !field && 'py-[calc((var(--slider-thumb)-var(--slider-track))/2)]',
        (field || showSteps) && 'mb-6',
        className,
      )}
    >
      <SliderPrimitive.Root
        className='relative -mx-[calc(var(--slider-thumb)/2)] flex h-(--slider-track) touch-none items-center select-none data-[disabled]:opacity-50'
        value={values}
        onValueChange={setValues}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        {...props}
      >
        <SliderPrimitive.Track className='relative mx-[calc(var(--slider-thumb)/2)] h-(--slider-track) grow overflow-hidden rounded-full bg-neutral-500 dark:bg-neutral-400'>
          <SliderPrimitive.Range className='bg-primary absolute h-full' />
        </SliderPrimitive.Track>
        {values.map((current, i) => {
          const thumbId = `${baseId}-thumb-${i}`;
          const role = thumbRole(i, values.length);
          let name: string | undefined;
          if (ariaLabel) name = role ? `${ariaLabel}, ${role.toLowerCase()}` : ariaLabel;
          else if (labelledBy) name = role;
          // Unnamed: fall back to the value so the thumb is never nameless. Name the slider.
          else name = role ?? formatValue(current);

          return (
            <SliderPrimitive.Thumb
              key={i}
              id={thumbId}
              aria-label={name}
              aria-labelledby={
                labelledBy ? (role ? `${labelledBy} ${thumbId}` : labelledBy) : undefined
              }
              aria-valuetext={formatValue(current)}
              aria-describedby={field?.descriptionId}
              className='bg-neutral-0 focus-visible:border-primary active:border-primary focus-visible:shadow-focus-ring block size-(--slider-thumb) cursor-grab rounded-full border border-neutral-500 transition-[box-shadow,border-color] focus-visible:outline-hidden active:cursor-grabbing active:shadow-[0_0_0_4px_var(--primary-100)] data-[disabled]:cursor-not-allowed motion-reduce:transition-none'
            />
          );
        })}
        {marks.length > 0 && (
          <div
            aria-hidden
            className='pointer-events-none absolute inset-x-[calc(var(--slider-thumb)/2)] top-full'
          >
            {marks.map(mark => {
              const percent = ((mark - min) / (max - min)) * 100;
              const active =
                values.length > 1
                  ? mark >= values[0] && mark <= values[values.length - 1]
                  : mark <= values[0];

              return (
                <div
                  key={mark}
                  data-active={active ? '' : undefined}
                  className='group absolute top-1 flex -translate-x-1/2 flex-col items-center'
                  style={{
                    left: `${percent}%`,
                  }}
                >
                  <div className='group-data-[active]:bg-primary-300 mb-1 h-1 w-px bg-neutral-500' />
                  {/* eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- 3.4's 11/14 step label has no typography component */}
                  <span
                    className={cn(
                      STEP_LABEL_VARIANTS({ size: resolvedSize }),
                      'group-data-[active]:text-primary dark:group-data-[active]:text-primary text-neutral-500 group-data-[active]:font-semibold dark:text-neutral-600',
                    )}
                  >
                    {mark}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </SliderPrimitive.Root>

      {showLabels && (
        <div className='mt-3 flex justify-between'>
          {values.map((current, i) => (
            // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- 16/24 body text; a plain span avoids the typography dependency
            <span
              key={i}
              className='text-neutral text-base leading-6 font-normal tracking-[0.03125rem]'
            >
              {formatValue(current)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export {
  Slider,
  SliderDescription,
  SliderField,
  SliderHeader,
  SliderInputs,
  SliderLabel,
  SliderValue,
};
