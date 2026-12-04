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
import { Body1, Body3, Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 slider (ux4g-slider). The stories set ux4g-slider-s or ux4g-slider-m;
 * small is the default. Small: a 4px track and a 16px thumb. Medium: a 6px track
 * and a 20px thumb. The track is neutral-200, the range primary, and the thumb a
 * neutral-0 disc with a 1px neutral-200 border. Focus and drag give the thumb a
 * primary border and a 4px primary-100 ring (3.4's own ring, not the shared focus
 * token).
 * UX4G's CSS defines the sizes again inside @media (max-width: 768px): small takes
 * the medium label, value, description, step label and input metrics, and medium's
 * track drops to 4px. Small keeps its 16px thumb and 4px track there, because 3.4's
 * base small rule (.ux4g-slider:not(.ux4g-slider-m)) outranks its media rule; that
 * is what the stories render. The [@media(max-width:768px)] classes below copy that.
 * The thumb's centre reaches the ends of the track, as in 3.4: Radix keeps thumbs inside
 * its root, so the root is wider than the track by one thumb (half on each side).
 * The slider is as tall as its track and the thumb overflows it, as in 3.4, so the
 * 8px field gap is measured from the track; in a field the slider keeps 3.4's 24px
 * bottom margin.
 * Field text, small / medium: label 12/16 and 14/18 (500), value 12/16 and 14/20
 * (600), description 12/16 and 14/20 with a 16px icon, step labels 11/14 and 12/16.
 * Step marks sit 4px under the track on a 1px, 4px tall neutral-500 tick; marks
 * inside the selected range turn primary.
 * Dark, as 3.4's [data-mode=dark]: track neutral-100, description and step label text
 * neutral-600, required marker error-300 (3.4 keeps the light red).
 */
const SLIDER_VARIANTS = cva('w-full', {
  variants: {
    size: {
      s: '[--slider-thumb:1rem] [--slider-track:0.25rem]',
      m: '[--slider-thumb:1.25rem] [--slider-track:0.375rem] [@media(max-width:768px)]:[--slider-track:0.25rem]',
    },
  },
  defaultVariants: {
    size: 's',
  },
});

const LABEL_VARIANTS = cva('inline-flex items-center gap-1 font-medium text-neutral-700', {
  variants: {
    size: {
      s: 'text-xs leading-4 [@media(max-width:768px)]:text-sm [@media(max-width:768px)]:leading-[18px]',
      m: 'text-sm leading-[18px]',
    },
  },
  defaultVariants: { size: 's' },
});

const LABEL_ICON_VARIANTS = cva(
  'inline-flex shrink-0 cursor-help items-center justify-center text-neutral-700 [&>svg]:size-full',
  {
    variants: {
      size: {
        s: 'size-3.5 [@media(max-width:768px)]:size-4',
        m: 'size-4',
      },
    },
    defaultVariants: { size: 's' },
  },
);

const VALUE_VARIANTS = cva(
  'inline-flex items-center gap-1 text-end font-semibold text-neutral-900',
  {
    variants: {
      size: {
        s: 'text-xs leading-4 [@media(max-width:768px)]:text-sm [@media(max-width:768px)]:leading-5',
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
        s: 'text-xs leading-4 [@media(max-width:768px)]:text-sm [@media(max-width:768px)]:leading-5',
        m: 'text-sm leading-5',
      },
    },
    defaultVariants: { size: 's' },
  },
);

const STEP_LABEL_VARIANTS = cva('font-medium', {
  variants: {
    size: {
      s: 'text-[0.6875rem] leading-[0.875rem] [@media(max-width:768px)]:text-xs [@media(max-width:768px)]:leading-4',
      m: 'text-xs leading-4',
    },
  },
  defaultVariants: { size: 's' },
});

/** Min and max boxes, as UX4G's range-box: 32px (36px small on narrow screens, and medium) tall. */
const RANGE_INPUT_CONTAINER = {
  s: 'h-8 w-auto min-w-10 justify-center [@media(max-width:768px)]:h-9 [@media(max-width:768px)]:min-w-[3.25rem] [@media(max-width:768px)]:text-base [@media(max-width:768px)]:leading-6',
  m: 'h-9 w-auto min-w-[3.25rem] justify-center text-base leading-6',
} as const;

/** The 3.4 range-box swaps Input's outline focus for a primary border and a primary-100 ring. */
const RANGE_INPUT_STATES =
  'hover:border-neutral-500 focus-within:border-primary-300! focus-within:outline-0 focus-within:shadow-[0_0_0_2px_var(--primary-100)]';

/** Lets a typography wrapper take its parent's text metrics. */
const INHERIT_TYPE = 'text-[length:inherit] leading-[inherit] tracking-normal';

/** Default label format. Hoisted so it is not a new reference each render. */
const asPercent = (value: number) => `${value}%`;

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
  /** Formats a value for the value badge, labels and thumb names. Defaults to appending `%`. */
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
  /** Shows the required marker after the label. */
  required?: boolean;
  /** Icon shown after the label text, such as an info icon. Decorative, so give it a `title` for a hint. */
  icon?: ReactNode;
}

/** Name of the slider. The thumbs inside the field are named by it through `aria-labelledby`. */
function SliderLabel({ className, required, icon, children, ...props }: ISliderLabelProps) {
  const field = useContext(SLIDER_FIELD_CONTEXT);
  const size = field?.size ?? 's';

  return (
    <Label2
      id={field?.labelId}
      className={cn(LABEL_VARIANTS({ size }), 'tracking-normal', className)}
      {...props}
    >
      {children}
      {required && (
        <Label2 aria-hidden className={cn(INHERIT_TYPE, 'text-error dark:text-error-300')}>
          *
        </Label2>
      )}
      {icon && (
        <Label2 aria-hidden className={cn(INHERIT_TYPE, LABEL_ICON_VARIANTS({ size }))}>
          {icon}
        </Label2>
      )}
    </Label2>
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
        <Label2 key={index} className={cn(INHERIT_TYPE, 'font-semibold')}>
          {field.formatValue(current)}
        </Label2>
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
    <Body3
      id={generatedId}
      className={cn(DESCRIPTION_VARIANTS({ size: field.size }), className)}
      {...props}
    >
      {icon && (
        <Label2
          aria-hidden
          className={cn(INHERIT_TYPE, 'inline-flex size-4 shrink-0 items-center [&>svg]:size-full')}
        >
          {icon}
        </Label2>
      )}
      {children}
    </Body3>
  );
}

interface ISliderRangeInputProps {
  index: number;
  label: string;
}

/** One editable box. Digits only; Enter or blur commits the value, clamped between its neighbours. */
function SliderRangeInput({ index, label }: ISliderRangeInputProps) {
  const field = useRequiredField('SliderInputs');
  const [draft, setDraft] = useState<string | null>(null);
  const { values, setValues, min, max } = field;
  const current = values[index];
  const text = draft ?? String(current);

  const commit = () => {
    if (draft === null) return;
    const parsed = Number.parseInt(draft, 10);
    const lower = index === 0 ? min : values[index - 1];
    const upper = index === values.length - 1 ? max : values[index + 1];
    const next = Math.min(upper, Math.max(lower, Number.isNaN(parsed) ? current : parsed));
    setDraft(null);
    if (next !== current) setValues(values.map((entry, i) => (i === index ? next : entry)));
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) =>
    setDraft(event.target.value.replace(/\D/g, ''));

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    event.currentTarget.blur();
  };

  return (
    <Input
      size='s'
      inputMode='numeric'
      aria-label={label}
      disabled={field.disabled}
      value={text}
      onChange={handleChange}
      onBlur={commit}
      onKeyDown={handleKeyDown}
      style={{ width: `${Math.max(String(max).length, text.length)}ch` }}
      className='flex-none text-center'
      containerClassName={cn(RANGE_INPUT_CONTAINER[field.size ?? 's'], RANGE_INPUT_STATES)}
    />
  );
}

/**
 * Editable boxes for the value: one for a single slider, minimum and maximum for a range.
 * Digits only, as in UX4G; a typed value is clamped to the bounds (and to the other thumb).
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
          label={isRange ? (index === 0 ? 'Minimum value' : 'Maximum value') : 'Value'}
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
  /** Formats a value for its label and for the thumb's accessible name. */
  formatValue?: (value: number) => string;
}

/**
 * Single or range slider, built on Radix so dragging, touch and keyboard
 * behaviour are not reimplemented.
 *
 * Pass two values for a range. Every thumb gets its own accessible name
 * through `formatValue`, because "50" alone tells a screen-reader user
 * nothing about what is being set. Inside a `SliderField` the field owns the
 * values, bounds, size and formatter, and the thumbs are also named by its label.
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

  const marks = useMemo(() => {
    if (!showSteps || step <= 0 || max <= min) return [];
    const count = Math.floor((max - min) / step + 1e-9);
    return Array.from({ length: count + 1 }, (_, i) => min + i * step);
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
        <SliderPrimitive.Track className='relative mx-[calc(var(--slider-thumb)/2)] h-(--slider-track) grow overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-100'>
          <SliderPrimitive.Range className='bg-primary absolute h-full' />
        </SliderPrimitive.Track>
        {values.map((current, i) => {
          const thumbId = `${baseId}-thumb-${i}`;
          const name =
            field && values.length > 1
              ? `${i === 0 ? 'Minimum' : 'Maximum'} ${formatValue(current)}`
              : formatValue(current);

          return (
            <SliderPrimitive.Thumb
              key={i}
              id={thumbId}
              aria-label={name}
              aria-labelledby={field ? `${field.labelId} ${thumbId}` : undefined}
              aria-describedby={field?.descriptionId}
              className='bg-neutral-0 focus-visible:border-primary active:border-primary block size-(--slider-thumb) cursor-grab rounded-full border border-neutral-200 transition-[box-shadow,border-color] focus-visible:shadow-[0_0_0_4px_var(--primary-100)] focus-visible:outline-none active:cursor-grabbing active:shadow-[0_0_0_4px_var(--primary-100)]'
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
                  <Label2
                    className={cn(
                      STEP_LABEL_VARIANTS({ size: resolvedSize }),
                      'group-data-[active]:text-primary dark:group-data-[active]:text-primary tracking-normal text-neutral-500 group-data-[active]:font-semibold dark:text-neutral-600',
                    )}
                  >
                    {mark}
                  </Label2>
                </div>
              );
            })}
          </div>
        )}
      </SliderPrimitive.Root>

      {showLabels && (
        <div className='mt-3 flex justify-between'>
          {values.map((current, i) => (
            <Body1 key={i} className='text-neutral'>
              {formatValue(current)}
            </Body1>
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
