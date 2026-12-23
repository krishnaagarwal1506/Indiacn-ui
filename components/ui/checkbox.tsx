'use client';

import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { cva, type VariantProps } from 'class-variance-authority';
import { Check, CircleAlert, CircleCheck, Info, Minus, TriangleAlert } from 'lucide-react';
import {
  ComponentProps,
  createContext,
  MouseEvent,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
} from 'react';

import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 checkbox (ux4g-checkbox). The box is 4px radius with a 1px border, and
 * its size is s 16, m 20 (the base, used when no size is given) or l 24px. UX4G's
 * CSS defines .ux4g-checkbox-m twice: the second block sits inside
 * @media (max-width: 768px) and gives m the l values (box, gap, label 16/20,
 * description 12/18, icons) on small screens. The `mobile:` classes below copy
 * that.
 * Unchecked: neutral-50 fill, neutral-200 border; hover neutral-200 fill with a
 * neutral-300 border; pressed neutral-300 fill with a neutral-400 border and a
 * focus ring. Checked and indeterminate: primary fill, primary-hover on hover and
 * primary-stronger pressed. The whole field row (label and description) is the
 * target, as in UX4G where the row is a <label>: hover and pressed follow it, and
 * a click anywhere on it toggles the box.
 * Error: a red-600 border on the unchecked box, red-200 hover fill and a red ring.
 * Disabled: neutral-200 fill, neutral-300 border, a faded mark; the label block drops
 * to 60% and its text to neutral/25.
 * Focus ring: 2px gap + 2px primary (shadow-focus-ring).
 * Label / description type: s 12/16 + 12/16, m 14/18 + 12/16, l 16/20 + 14/18.
 * Gap between control and text: 4px (s), 8px (m), 12px (l). Label weight is 500.
 */
const CHECKBOX_VARIANTS = cva(
  [
    'group peer relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[0.25rem] border',
    'transition-[color,background-color,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none focus-visible:outline-hidden focus-visible:shadow-focus-ring',
    // checked and indeterminate are the base look; unchecked overrides it
    'border-primary bg-primary text-neutral-50',
    // 3.4 dark: hover fill primary-400 (bg-primary-hover) under a primary-200 border (the
    // mirrored primary-700)
    'hover:border-primary-700 hover:bg-primary-hover group-hover/checkbox-field:border-primary-700 group-hover/checkbox-field:bg-primary-hover',
    'active:border-primary-stronger active:bg-primary-stronger active:shadow-focus-ring group-active/checkbox-field:border-primary-stronger group-active/checkbox-field:bg-primary-stronger group-active/checkbox-field:shadow-focus-ring',
    'data-[state=unchecked]:border-neutral-200 data-[state=unchecked]:bg-neutral-50',
    'data-[state=unchecked]:hover:border-neutral-300 data-[state=unchecked]:hover:bg-neutral-subtle data-[state=unchecked]:group-hover/checkbox-field:border-neutral-300 data-[state=unchecked]:group-hover/checkbox-field:bg-neutral-subtle',
    // 3.4 dark: border-color-neutral-hover is neutral-700, which no semantic token covers
    'dark:data-[state=unchecked]:hover:border-neutral-200 dark:data-[state=unchecked]:group-hover/checkbox-field:border-neutral-200',
    'data-[state=unchecked]:active:border-neutral-400 data-[state=unchecked]:active:bg-neutral-300 data-[state=unchecked]:group-active/checkbox-field:border-neutral-400 data-[state=unchecked]:group-active/checkbox-field:bg-neutral-300',
    'dark:data-[state=unchecked]:active:border-neutral-300 dark:data-[state=unchecked]:active:bg-neutral-200 dark:data-[state=unchecked]:group-active/checkbox-field:border-neutral-300 dark:data-[state=unchecked]:group-active/checkbox-field:bg-neutral-200',
    // error (only the unchecked box changes, as in UX4G)
    // important, as in UX4G, so the error border and hover fill beat the (dark) hover and pressed rules
    'data-[error]:data-[state=unchecked]:border-error!',
    'data-[error]:data-[state=unchecked]:hover:bg-error-200! data-[error]:data-[state=unchecked]:group-hover/checkbox-field:bg-error-200!',
    'data-[error]:data-[state=unchecked]:focus-visible:shadow-[0_0_0_2px_var(--neutral-50),0_0_0_4px_var(--error)] data-[error]:data-[state=unchecked]:active:shadow-[0_0_0_2px_var(--neutral-50),0_0_0_4px_var(--error)] data-[error]:data-[state=unchecked]:group-active/checkbox-field:shadow-[0_0_0_2px_var(--neutral-50),0_0_0_4px_var(--error)]',
    // disabled
    'disabled:pointer-events-none disabled:border-neutral-300 disabled:bg-neutral-200 disabled:text-neutral/25',
    'disabled:data-[state=unchecked]:border-neutral-300 disabled:data-[state=unchecked]:bg-neutral-200',
    'dark:disabled:bg-neutral/25 dark:disabled:data-[state=unchecked]:bg-neutral/25',
  ],
  {
    variants: {
      size: {
        s: 'size-4',
        m: 'size-5 mobile:size-6',
        l: 'size-6',
      },
    },
    defaultVariants: {
      size: 'm',
    },
  },
);

const CHECKBOX_FIELD_VARIANTS = cva(
  'group/checkbox-field flex w-full cursor-pointer items-baseline select-none data-[disabled]:pointer-events-none data-[disabled]:cursor-not-allowed',
  {
    variants: {
      size: {
        s: 'gap-1',
        m: 'gap-2 mobile:gap-3',
        l: 'gap-3',
      },
    },
    defaultVariants: {
      size: 'm',
    },
  },
);

const CHECKBOX_LABEL_VARIANTS = cva(
  'text-neutral inline-flex flex-1 cursor-pointer items-center gap-1 font-medium',
  {
    variants: {
      size: {
        s: 'text-xs leading-4',
        m: 'text-sm leading-[18px] mobile:text-base mobile:leading-5',
        l: 'text-base leading-5',
      },
    },
    defaultVariants: {
      size: 'm',
    },
  },
);

const CHECKBOX_LABEL_ICON_VARIANTS = cva(
  'inline-flex shrink-0 items-center justify-center text-neutral-700',
  {
    variants: {
      size: {
        s: '[&>svg]:size-4',
        m: '[&>svg]:size-5 mobile:[&>svg]:size-6',
        l: '[&>svg]:size-6',
      },
    },
    defaultVariants: {
      size: 'm',
    },
  },
);

const CHECKBOX_DESCRIPTION_VARIANTS = cva('flex items-start gap-1 font-normal', {
  variants: {
    size: {
      s: 'text-xs leading-4 [&>svg]:size-3.5',
      m: 'text-xs leading-4 [&>svg]:size-4 mobile:leading-[18px] mobile:[&>svg]:size-[18px]',
      l: 'text-sm leading-[18px] [&>svg]:size-[18px]',
    },
    status: {
      helper: 'text-neutral-700 [&>svg]:text-neutral-700',
      // 3.4 text-status-* (800 light, 300 dark) and icon-status-* (600 in both)
      error: 'text-error-text [&>svg]:text-error-icon',
      warning: 'text-warning-text [&>svg]:text-warning-icon',
      success: 'text-success-text [&>svg]:text-success-icon',
      info: 'text-info-text [&>svg]:text-info-icon',
    },
  },
  defaultVariants: {
    size: 'm',
    status: 'helper',
  },
});

/** Shared empty default for `CheckboxGroup`'s `defaultValue`. */
const NO_VALUES: string[] = [];

const DESCRIPTION_ICONS = {
  helper: Info,
  error: CircleAlert,
  warning: TriangleAlert,
  success: CircleCheck,
  info: Info,
} as const;

type TCheckboxSize = NonNullable<VariantProps<typeof CHECKBOX_VARIANTS>['size']>;
type TCheckboxStatus = keyof typeof DESCRIPTION_ICONS;
type TCheckedState = boolean | 'indeterminate';

interface ICheckboxFieldContext {
  id: string;
  size: TCheckboxSize | undefined;
  disabled: boolean | undefined;
  error: boolean | undefined;
  required: boolean;
  /** Ids of every mounted `CheckboxDescription`, in mount order. */
  descriptionIds: string[];
  addDescription: (id: string) => void;
  removeDescription: (id: string) => void;
  setLabelRequired: (required: boolean) => void;
}

const CHECKBOX_FIELD_CONTEXT = createContext<ICheckboxFieldContext | null>(null);

interface ICheckboxGroupContext {
  value: string[];
  setChecked: (itemValue: string, checked: boolean) => void;
  size: TCheckboxSize | undefined;
  disabled: boolean | undefined;
  error: boolean | undefined;
}

const CHECKBOX_GROUP_CONTEXT = createContext<ICheckboxGroupContext | null>(null);

interface ICheckboxProps
  extends Omit<ComponentProps<typeof CheckboxPrimitive.Root>, 'children'>,
    VariantProps<typeof CHECKBOX_VARIANTS> {
  /** Shows the error border on the unchecked box and sets `aria-invalid`. */
  error?: boolean;
}

/**
 * Tri-state checkbox built on the Radix Checkbox primitive. Inside a `CheckboxField`
 * it picks up the field's size, id, error, disabled and required state, and its
 * descriptions (added to any `aria-describedby` you pass). Inside a `CheckboxGroup`,
 * a `value` makes it checked when the group's value includes it.
 */
function Checkbox({
  className,
  size,
  id,
  disabled,
  error,
  required,
  checked,
  value,
  onCheckedChange,
  'aria-describedby': ariaDescribedBy,
  ...props
}: ICheckboxProps) {
  const field = useContext(CHECKBOX_FIELD_CONTEXT);
  const group = useContext(CHECKBOX_GROUP_CONTEXT);
  const resolvedSize = size ?? field?.size ?? group?.size ?? 'm';
  const resolvedDisabled = disabled ?? field?.disabled ?? group?.disabled;
  const resolvedError = (error ?? field?.error ?? group?.error) && !resolvedDisabled;
  const groupChecked =
    checked === undefined && typeof value === 'string' ? group?.value.includes(value) : undefined;
  const setGroupChecked = group?.setChecked;
  const describedBy =
    [ariaDescribedBy, ...(field?.descriptionIds ?? [])].filter(Boolean).join(' ') || undefined;

  const handleCheckedChange = useCallback(
    (next: TCheckedState) => {
      if (groupChecked !== undefined && typeof value === 'string') {
        setGroupChecked?.(value, next === true);
      }
      onCheckedChange?.(next);
    },
    [groupChecked, value, setGroupChecked, onCheckedChange],
  );

  return (
    <CheckboxPrimitive.Root
      id={id ?? field?.id}
      disabled={resolvedDisabled}
      required={required ?? field?.required}
      aria-describedby={describedBy}
      aria-invalid={resolvedError || undefined}
      data-error={resolvedError ? '' : undefined}
      value={value}
      checked={checked ?? groupChecked}
      onCheckedChange={handleCheckedChange}
      className={cn(CHECKBOX_VARIANTS({ size: resolvedSize }), className)}
      {...props}
    >
      {/* Always mounted so the box keeps the same baseline when unchecked (an empty box
          would sit higher in the baseline-aligned field row). */}
      <CheckboxPrimitive.Indicator
        forceMount
        className='flex size-full items-center justify-center'
      >
        <Check
          className='size-[60%] transition-[opacity,scale] duration-200 group-data-[state=indeterminate]:hidden group-data-[state=unchecked]:scale-50 group-data-[state=unchecked]:opacity-0 motion-reduce:transition-none'
          strokeWidth={3}
          aria-hidden
        />
        <Minus
          className='size-[60%] group-data-[state=checked]:hidden group-data-[state=unchecked]:hidden'
          strokeWidth={3}
          aria-hidden
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

interface ICheckboxFieldProps extends ComponentProps<'div'> {
  /** Control and text size. Defaults to the group's size, then `m`. */
  size?: TCheckboxSize;
  /** Id given to the checkbox so `CheckboxLabel` can point at it. Generated when omitted. */
  id?: string;
  /** Dims the label block and disables the checkbox inside. */
  disabled?: boolean;
  /** Error state for the checkbox inside. */
  error?: boolean;
  /** Marks the checkbox inside as required. `CheckboxLabel required` does the same. */
  required?: boolean;
  /** Puts the control after the text instead of before it. */
  reverse?: boolean;
}

/** Controls a click on the row passes by: they handle their own clicks. */
const INTERACTIVE = 'button, a, input, select, textarea, label, [role=checkbox]';

/**
 * Layout for a checkbox with its label and description. Wrap `Checkbox` and `CheckboxContent`.
 * As in UX4G, where the row is a `<label>`, a click anywhere on the row toggles the box.
 */
function CheckboxField({
  className,
  size,
  id,
  disabled,
  error,
  required = false,
  reverse = false,
  onClick,
  ...props
}: ICheckboxFieldProps) {
  const group = useContext(CHECKBOX_GROUP_CONTEXT);
  const generatedId = useId();
  const [descriptionIds, setDescriptionIds] = useState<string[]>([]);
  const [labelRequired, setLabelRequired] = useState(false);
  const resolvedId = id ?? generatedId;
  const resolvedSize = size ?? group?.size;
  const resolvedDisabled = disabled ?? group?.disabled;
  const resolvedError = error ?? group?.error;

  const addDescription = useCallback(
    (descriptionId: string) =>
      setDescriptionIds(ids => (ids.includes(descriptionId) ? ids : [...ids, descriptionId])),
    [],
  );
  const removeDescription = useCallback(
    (descriptionId: string) => setDescriptionIds(ids => ids.filter(i => i !== descriptionId)),
    [],
  );

  const context = useMemo(
    () => ({
      id: resolvedId,
      size: resolvedSize,
      disabled: resolvedDisabled,
      error: resolvedError,
      required: required || labelRequired,
      descriptionIds,
      addDescription,
      removeDescription,
      setLabelRequired,
    }),
    [
      resolvedId,
      resolvedSize,
      resolvedDisabled,
      resolvedError,
      required,
      labelRequired,
      descriptionIds,
      addDescription,
      removeDescription,
    ],
  );

  const handleClick = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      onClick?.(event);
      if (event.defaultPrevented) return;
      if (event.target instanceof Element && event.target.closest(INTERACTIVE)) return;
      event.currentTarget.querySelector<HTMLButtonElement>('button[role=checkbox]')?.click();
    },
    [onClick],
  );

  return (
    <CHECKBOX_FIELD_CONTEXT.Provider value={context}>
      {/* eslint-disable-next-line eslint-frontend-rules/no-focusable-non-interactive-elements -- a pointer convenience, as 3.4's row <label>: the checkbox inside stays the one keyboard target */}
      <div
        data-disabled={resolvedDisabled ? '' : undefined}
        className={cn(
          CHECKBOX_FIELD_VARIANTS({ size: resolvedSize ?? 'm' }),
          reverse && 'flex-row-reverse',
          className,
        )}
        onClick={handleClick}
        {...props}
      />
    </CHECKBOX_FIELD_CONTEXT.Provider>
  );
}

/** Text block next to the control: holds `CheckboxLabel` and `CheckboxDescription`. */
function CheckboxContent({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'group-data-[disabled]/checkbox-field:[&_*]:text-neutral/25 flex flex-1 flex-col items-start justify-center gap-1 group-data-[disabled]/checkbox-field:opacity-60',
        className,
      )}
      {...props}
    />
  );
}

interface ICheckboxLabelProps extends ComponentProps<'label'> {
  /** Shows the required marker and sets `required` (`aria-required`) on the field's checkbox. */
  required?: boolean;
  /** Icon shown after the label text. */
  icon?: ReactNode;
}

/** Label for the checkbox. Clicking it toggles the control. The required marker and icon follow the text. */
function CheckboxLabel({
  className,
  required = false,
  icon,
  children,
  htmlFor,
  ...props
}: ICheckboxLabelProps) {
  const field = useContext(CHECKBOX_FIELD_CONTEXT);
  const group = useContext(CHECKBOX_GROUP_CONTEXT);
  const size = field?.size ?? group?.size ?? 'm';
  const setLabelRequired = field?.setLabelRequired;

  useEffect(() => {
    setLabelRequired?.(required);
    return () => setLabelRequired?.(false);
  }, [required, setLabelRequired]);

  return (
    <label
      htmlFor={htmlFor ?? field?.id}
      className={cn(
        CHECKBOX_LABEL_VARIANTS({ size }),
        'group-data-[disabled]/checkbox-field:cursor-not-allowed',
        className,
      )}
      {...props}
    >
      {children}
      {required && (
        // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- decorative marker inside the label; it inherits the label's type
        <span aria-hidden className='text-error-text'>
          *
        </span>
      )}
      {icon && (
        // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- icon box, no text
        <span aria-hidden className={CHECKBOX_LABEL_ICON_VARIANTS({ size })}>
          {icon}
        </span>
      )}
    </label>
  );
}

interface ICheckboxDescriptionProps extends Omit<ComponentProps<'span'>, 'id'> {
  /** Tone of the text and its icon. Defaults to `helper`. */
  status?: TCheckboxStatus;
}

/**
 * Helper, error, warning, success or info text under the label. Linked to the
 * checkbox with `aria-describedby`; a field can hold more than one.
 */
function CheckboxDescription({
  className,
  status = 'helper',
  children,
  ...props
}: ICheckboxDescriptionProps) {
  const field = useContext(CHECKBOX_FIELD_CONTEXT);
  const group = useContext(CHECKBOX_GROUP_CONTEXT);
  const generatedId = useId();
  const size = field?.size ?? group?.size ?? 'm';
  const Icon = DESCRIPTION_ICONS[status];
  const addDescription = field?.addDescription;
  const removeDescription = field?.removeDescription;

  useEffect(() => {
    addDescription?.(generatedId);
    return () => removeDescription?.(generatedId);
  }, [generatedId, addDescription, removeDescription]);

  return (
    // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- the size and status variants set the 3.4 type scale, which no typography component matches
    <span
      id={generatedId}
      className={cn(CHECKBOX_DESCRIPTION_VARIANTS({ size, status }), className)}
      {...props}
    >
      <Icon aria-hidden className='shrink-0' />
      {children}
    </span>
  );
}

interface ICheckboxGroupProps extends Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> {
  /** Controlled list of checked item values. */
  value?: string[];
  /** Initial list of checked item values when uncontrolled. */
  defaultValue?: string[];
  /** Fires with the new list when a checkbox in the group changes. */
  onValueChange?: (value: string[]) => void;
  /** Size shared with every checkbox and field inside. */
  size?: TCheckboxSize;
  /** Disables every checkbox inside. */
  disabled?: boolean;
  /** Error state shared with every checkbox inside. */
  error?: boolean;
  /** Stacks the options (default) or lays them in a row. */
  orientation?: 'vertical' | 'horizontal';
}

/**
 * Groups related checkboxes. Give each `Checkbox` a `value`; the group keeps the list
 * of checked values, controlled with `value` or uncontrolled with `defaultValue`.
 * Name the group with `aria-labelledby` or `aria-label`.
 */
function CheckboxGroup({
  className,
  value,
  defaultValue = NO_VALUES,
  onValueChange,
  size,
  disabled,
  error,
  orientation = 'vertical',
  ...props
}: ICheckboxGroupProps) {
  const [internal, setInternal] = useState<string[]>(defaultValue);
  const current = value ?? internal;

  const setChecked = useCallback(
    (itemValue: string, checked: boolean) => {
      const next = checked
        ? current.includes(itemValue)
          ? current
          : [...current, itemValue]
        : current.filter(entry => entry !== itemValue);
      if (value === undefined) setInternal(next);
      onValueChange?.(next);
    },
    [current, value, onValueChange],
  );

  const context = useMemo(
    () => ({ value: current, setChecked, size, disabled, error }),
    [current, setChecked, size, disabled, error],
  );

  return (
    <CHECKBOX_GROUP_CONTEXT.Provider value={context}>
      <div
        role='group'
        className={cn(
          'flex gap-3',
          orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap',
          className,
        )}
        {...props}
      />
    </CHECKBOX_GROUP_CONTEXT.Provider>
  );
}

export {
  Checkbox,
  CheckboxContent,
  CheckboxDescription,
  CheckboxField,
  CheckboxGroup,
  CheckboxLabel,
};
