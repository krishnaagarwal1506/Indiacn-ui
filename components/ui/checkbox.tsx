'use client';

import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { cva, type VariantProps } from 'class-variance-authority';
import { Check, CircleAlert, CircleCheck, Info, Minus, TriangleAlert } from 'lucide-react';
import {
  ComponentProps,
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
} from 'react';

import { Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 checkbox (ux4g-checkbox). The box is 4px radius with a 1px border, and
 * its size is s 16, m 20 (the base, used when no size is given) or l 24px. UX4G's
 * CSS defines .ux4g-checkbox-m twice: the second block sits inside
 * @media (max-width: 768px) and gives m the l values (box, gap, label 16/20,
 * description 12/18, icons) on small screens. The [@media(max-width:768px)]
 * classes below copy that.
 * Unchecked: neutral-50 fill, neutral-200 border; hover neutral-200 fill with a
 * neutral-300 border; pressed neutral-300 fill with a neutral-400 border and a
 * focus ring. Checked and indeterminate: primary fill, primary-700 on hover and
 * primary-800 pressed. Hover and pressed also follow the whole field row (label
 * and description), as in UX4G where the hover target is the row.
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
    'transition-[color,background-color,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] focus-visible:outline-none focus-visible:shadow-focus-ring',
    // checked and indeterminate are the base look; unchecked overrides it
    'border-primary bg-primary text-neutral-50',
    'hover:border-primary-700 hover:bg-primary-700 group-hover/checkbox-field:border-primary-700 group-hover/checkbox-field:bg-primary-700',
    // 3.4 dark: hover fill primary-400 (#8670ff) under a primary-200 (#c0b3ff) border
    'dark:hover:bg-primary-500 dark:group-hover/checkbox-field:bg-primary-500',
    'active:border-primary-800 active:bg-primary-800 active:shadow-focus-ring group-active/checkbox-field:border-primary-800 group-active/checkbox-field:bg-primary-800 group-active/checkbox-field:shadow-focus-ring',
    'dark:active:border-primary-700 dark:active:bg-primary-700 dark:group-active/checkbox-field:border-primary-700 dark:group-active/checkbox-field:bg-primary-700',
    'data-[state=unchecked]:border-neutral-200 data-[state=unchecked]:bg-neutral-50',
    'data-[state=unchecked]:hover:border-neutral-300 data-[state=unchecked]:hover:bg-neutral-200 data-[state=unchecked]:group-hover/checkbox-field:border-neutral-300 data-[state=unchecked]:group-hover/checkbox-field:bg-neutral-200',
    'dark:data-[state=unchecked]:hover:border-neutral-200 dark:data-[state=unchecked]:hover:bg-neutral-100 dark:data-[state=unchecked]:group-hover/checkbox-field:border-neutral-200 dark:data-[state=unchecked]:group-hover/checkbox-field:bg-neutral-100',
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
        m: 'size-5 [@media(max-width:768px)]:size-6',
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
        m: 'gap-2 [@media(max-width:768px)]:gap-3',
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
        m: 'text-sm leading-[18px] [@media(max-width:768px)]:text-base [@media(max-width:768px)]:leading-5',
        l: 'text-base leading-5',
      },
    },
    defaultVariants: {
      size: 'm',
    },
  },
);

const CHECKBOX_DESCRIPTION_VARIANTS = cva('flex items-start gap-1', {
  variants: {
    size: {
      s: 'text-xs leading-4 [&>svg]:size-3.5',
      m: 'text-xs leading-4 [&>svg]:size-4 [@media(max-width:768px)]:leading-[18px] [@media(max-width:768px)]:[&>svg]:size-[18px]',
      l: 'text-sm leading-[18px] [&>svg]:size-[18px]',
    },
    status: {
      helper: 'text-neutral-700 [&>svg]:text-neutral-700',
      // 3.4 dark: text is the -300 step and the icon the -600 step of the light scale
      error: 'text-error-800 dark:text-error [&>svg]:text-error dark:[&>svg]:text-error-300',
      warning:
        'text-warning-800 dark:text-warning [&>svg]:text-warning dark:[&>svg]:text-warning-300',
      success:
        'text-success-800 dark:text-success [&>svg]:text-success dark:[&>svg]:text-success-300',
      info: 'text-info-800 dark:text-info [&>svg]:text-info dark:[&>svg]:text-info-300',
    },
  },
  defaultVariants: {
    size: 'm',
    status: 'helper',
  },
});

/** Undoes Label2's own type so a span keeps the size and colour set around it. */
const INHERIT_TYPE = 'text-[length:inherit] leading-[inherit] font-normal tracking-normal';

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
  descriptionId: string | undefined;
  setDescriptionId: (id: string | undefined) => void;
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
 * it picks up the field's size, id, error and disabled state and description. Inside a
 * `CheckboxGroup`, a `value` makes it checked when the group's value includes it.
 */
function Checkbox({
  className,
  size,
  id,
  disabled,
  error,
  checked,
  value,
  onCheckedChange,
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
      aria-describedby={field?.descriptionId}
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
          className='size-[60%] transition-[opacity,scale] duration-200 group-data-[state=indeterminate]:hidden group-data-[state=unchecked]:scale-50 group-data-[state=unchecked]:opacity-0'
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
  /** Puts the control after the text instead of before it. */
  reverse?: boolean;
}

/** Layout for a checkbox with its label and description. Wrap `Checkbox` and `CheckboxContent`. */
function CheckboxField({
  className,
  size,
  id,
  disabled,
  error,
  reverse = false,
  ...props
}: ICheckboxFieldProps) {
  const group = useContext(CHECKBOX_GROUP_CONTEXT);
  const generatedId = useId();
  const [descriptionId, setDescriptionId] = useState<string | undefined>();
  const resolvedId = id ?? generatedId;
  const resolvedSize = size ?? group?.size;
  const resolvedDisabled = disabled ?? group?.disabled;
  const resolvedError = error ?? group?.error;
  const context = useMemo(
    () => ({
      id: resolvedId,
      size: resolvedSize,
      disabled: resolvedDisabled,
      error: resolvedError,
      descriptionId,
      setDescriptionId,
    }),
    [resolvedId, resolvedSize, resolvedDisabled, resolvedError, descriptionId],
  );

  return (
    <CHECKBOX_FIELD_CONTEXT.Provider value={context}>
      <div
        data-disabled={resolvedDisabled ? '' : undefined}
        className={cn(
          CHECKBOX_FIELD_VARIANTS({ size: resolvedSize ?? 'm' }),
          reverse && 'flex-row-reverse',
          className,
        )}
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
  /** Shows the required marker after the label. */
  required?: boolean;
  /** Icon shown after the label text. */
  icon?: ReactNode;
}

/** Label for the checkbox. Clicking it toggles the control. The required marker and icon follow the text. */
function CheckboxLabel({
  className,
  required,
  icon,
  children,
  htmlFor,
  ...props
}: ICheckboxLabelProps) {
  const field = useContext(CHECKBOX_FIELD_CONTEXT);
  const group = useContext(CHECKBOX_GROUP_CONTEXT);
  const size = field?.size ?? group?.size ?? 'm';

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
        <Label2 aria-hidden className={cn(INHERIT_TYPE, 'text-error-800 dark:text-error')}>
          *
        </Label2>
      )}
      {icon && (
        <Label2
          aria-hidden
          className={cn(
            INHERIT_TYPE,
            'inline-flex shrink-0 items-center justify-center text-neutral-700',
            size === 's'
              ? '[&>svg]:size-4'
              : size === 'm'
                ? '[&>svg]:size-5 [@media(max-width:768px)]:[&>svg]:size-6'
                : '[&>svg]:size-6',
          )}
        >
          {icon}
        </Label2>
      )}
    </label>
  );
}

interface ICheckboxDescriptionProps extends Omit<ComponentProps<'span'>, 'id'> {
  /** Tone of the text and its icon. Defaults to `helper`. */
  status?: TCheckboxStatus;
}

/** Helper, error, warning, success or info text under the label. Linked to the checkbox with `aria-describedby`. */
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
  const setDescriptionId = field?.setDescriptionId;

  useEffect(() => {
    setDescriptionId?.(generatedId);
    return () => setDescriptionId?.(undefined);
  }, [generatedId, setDescriptionId]);

  return (
    <Label2
      id={generatedId}
      className={cn(
        'font-normal tracking-normal',
        CHECKBOX_DESCRIPTION_VARIANTS({ size, status }),
        className,
      )}
      {...props}
    >
      <Icon aria-hidden className='shrink-0' />
      {children}
    </Label2>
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
