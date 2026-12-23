'use client';

import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import { cva, type VariantProps } from 'class-variance-authority';
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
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
 * UX4G 3.4 radio (ux4g-radio). The mark is a circle with a 1px border, and its size is
 * s 16, m 20 (the base, used when no size is given) or l 24px, with a dot of 50% of the
 * mark. UX4G's CSS defines .ux4g-radio-m twice: the second block sits inside
 * @media (max-width: 768px) and gives m the l values (mark, gap, label 16/20,
 * description 14/18, icons) on small screens. The `mobile:` classes below copy that.
 * Unchecked: neutral-50 fill, neutral-200 border; hover neutral-200 fill with a
 * neutral-300 border; pressed neutral-300 fill with a neutral-400 border (no ring).
 * Checked: primary fill and border with a light dot, primary-hover on hover and
 * primary-stronger pressed. The whole field row (label and description) is the target,
 * as in UX4G where the row is a <label>: hover and pressed follow it, and a click
 * anywhere on it selects the option.
 * Error: a red-600 border on the unchecked mark, red-200 hover fill and a red focus ring;
 * all three are !important in UX4G.
 * Disabled: neutral-200 fill, neutral-300 border, a faded dot; the label block drops
 * to 60% and its text to neutral/25.
 * Focus ring: 2px gap + 2px primary (shadow-focus-ring), in place of the mark's l1 shadow
 * (shadow-l1), which every other state keeps.
 * The required marker has no colour of its own in UX4G's radio, so it follows the label.
 * Label / description type: s 12/16 + 12/16, m 14/18 + 12/16, l 16/20 + 14/18.
 * Gap between control and text: 4px (s), 8px (m), 12px (l). Label weight is 500.
 * The mark and the text block are top-aligned (align-items: flex-start), as in UX4G.
 */
const RADIO_ITEM_VARIANTS = cva(
  [
    'group peer relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border',
    'transition-[color,background-color,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none focus-visible:outline-hidden focus-visible:shadow-focus-ring',
    // 3.4 l1 elevation on the mark
    'shadow-l1',
    // checked is the base look; unchecked overrides it
    'border-primary bg-primary text-neutral-50',
    // 3.4 dark: hover fill primary-400 (bg-primary-hover) under a primary-200 border (the
    // mirrored primary-700)
    'hover:border-primary-700 hover:bg-primary-hover group-hover/radio-field:border-primary-700 group-hover/radio-field:bg-primary-hover',
    'active:border-primary-stronger active:bg-primary-stronger group-active/radio-field:border-primary-stronger group-active/radio-field:bg-primary-stronger',
    'data-[state=unchecked]:border-neutral-200 data-[state=unchecked]:bg-neutral-50',
    'data-[state=unchecked]:hover:border-neutral-300 data-[state=unchecked]:hover:bg-neutral-subtle data-[state=unchecked]:group-hover/radio-field:border-neutral-300 data-[state=unchecked]:group-hover/radio-field:bg-neutral-subtle',
    // 3.4 dark: border-color-neutral-hover is neutral-700, which no semantic token covers
    'dark:data-[state=unchecked]:hover:border-neutral-200 dark:data-[state=unchecked]:group-hover/radio-field:border-neutral-200',
    'data-[state=unchecked]:active:border-neutral-400 data-[state=unchecked]:active:bg-neutral-300 data-[state=unchecked]:group-active/radio-field:border-neutral-400 data-[state=unchecked]:group-active/radio-field:bg-neutral-300',
    'dark:data-[state=unchecked]:active:border-neutral-300 dark:data-[state=unchecked]:active:bg-neutral-200 dark:data-[state=unchecked]:group-active/radio-field:border-neutral-300 dark:data-[state=unchecked]:group-active/radio-field:bg-neutral-200',
    // error (only the unchecked mark changes, as in UX4G)
    // important, as in UX4G, so the error border and hover fill beat the (dark) hover and pressed rules
    'data-[error]:data-[state=unchecked]:border-error!',
    'data-[error]:data-[state=unchecked]:hover:border-error! data-[error]:data-[state=unchecked]:hover:bg-error-200! data-[error]:data-[state=unchecked]:group-hover/radio-field:border-error! data-[error]:data-[state=unchecked]:group-hover/radio-field:bg-error-200!',
    'data-[error]:data-[state=unchecked]:focus-visible:shadow-[0_0_0_2px_var(--neutral-50),0_0_0_4px_var(--error)]!',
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

const RADIO_FIELD_VARIANTS = cva(
  'group/radio-field flex w-full cursor-pointer items-start select-none data-[disabled]:pointer-events-none data-[disabled]:cursor-not-allowed',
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

const RADIO_LABEL_VARIANTS = cva(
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

const RADIO_LABEL_ICON_VARIANTS = cva(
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

const RADIO_DESCRIPTION_VARIANTS = cva('flex items-start gap-1 font-normal', {
  variants: {
    size: {
      s: 'text-xs leading-4 [&>svg]:size-3.5',
      m: 'text-xs leading-4 [&>svg]:size-4 mobile:text-sm mobile:leading-[18px] mobile:[&>svg]:size-[18px]',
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

const DESCRIPTION_ICONS = {
  helper: Info,
  error: CircleAlert,
  warning: TriangleAlert,
  success: CircleCheck,
  info: Info,
} as const;

type TRadioSize = NonNullable<VariantProps<typeof RADIO_ITEM_VARIANTS>['size']>;
type TRadioStatus = keyof typeof DESCRIPTION_ICONS;

interface IRadioFieldContext {
  id: string;
  size: TRadioSize | undefined;
  disabled: boolean | undefined;
  error: boolean | undefined;
  /** Ids of every mounted `RadioGroupDescription`, in mount order. */
  descriptionIds: string[];
  addDescription: (id: string) => void;
  removeDescription: (id: string) => void;
}

const RADIO_FIELD_CONTEXT = createContext<IRadioFieldContext | null>(null);

interface IRadioGroupContext {
  size: TRadioSize | undefined;
  disabled: boolean | undefined;
  error: boolean | undefined;
}

const RADIO_GROUP_CONTEXT = createContext<IRadioGroupContext | null>(null);

interface IRadioGroupProps extends ComponentProps<typeof RadioGroupPrimitive.Root> {
  /** Size shared with every item and field inside. */
  size?: TRadioSize;
  /** Error state shared with every item inside. */
  error?: boolean;
}

/**
 * Container for a set of mutually exclusive radio options. Controlled with `value` or
 * uncontrolled with `defaultValue`. Name the group with `aria-labelledby` or `aria-label`.
 */
function RadioGroup({ className, size, error, disabled, orientation, ...props }: IRadioGroupProps) {
  const context = useMemo(() => ({ size, disabled, error }), [size, disabled, error]);

  return (
    <RADIO_GROUP_CONTEXT.Provider value={context}>
      <RadioGroupPrimitive.Root
        disabled={disabled}
        orientation={orientation}
        aria-invalid={error && !disabled ? true : undefined}
        className={cn(
          'gap-3',
          orientation === 'horizontal' ? 'flex flex-row flex-wrap' : 'grid',
          className,
        )}
        {...props}
      />
    </RADIO_GROUP_CONTEXT.Provider>
  );
}

interface IRadioGroupItemProps
  extends Omit<ComponentProps<typeof RadioGroupPrimitive.Item>, 'children'>,
    VariantProps<typeof RADIO_ITEM_VARIANTS> {
  /** Shows the error border on the unchecked mark. */
  error?: boolean;
}

/**
 * Single radio option built on the Radix Radio Group item. Inside a `RadioGroupField`
 * it picks up the field's size, id, error and disabled state, and its descriptions
 * (added to any `aria-describedby` you pass). Otherwise it follows the group's size,
 * error and disabled state.
 */
function RadioGroupItem({
  className,
  size,
  id,
  disabled,
  error,
  'aria-describedby': ariaDescribedBy,
  ...props
}: IRadioGroupItemProps) {
  const field = useContext(RADIO_FIELD_CONTEXT);
  const group = useContext(RADIO_GROUP_CONTEXT);
  const resolvedSize = size ?? field?.size ?? group?.size ?? 'm';
  const resolvedDisabled = disabled ?? field?.disabled ?? group?.disabled;
  const resolvedError = (error ?? field?.error ?? group?.error) && !resolvedDisabled;
  const describedBy =
    [ariaDescribedBy, ...(field?.descriptionIds ?? [])].filter(Boolean).join(' ') || undefined;

  return (
    <RadioGroupPrimitive.Item
      id={id ?? field?.id}
      disabled={resolvedDisabled}
      aria-describedby={describedBy}
      data-error={resolvedError ? '' : undefined}
      className={cn(RADIO_ITEM_VARIANTS({ size: resolvedSize }), className)}
      {...props}
    >
      {/* Always mounted so the dot can scale and fade in and out, as in UX4G. */}
      <RadioGroupPrimitive.Indicator
        forceMount
        className={cn(
          'flex size-full items-center justify-center',
          "after:size-1/2 after:rounded-full after:bg-neutral-50 after:content-['']",
          'after:transition-[opacity,scale] after:duration-200 after:ease-[cubic-bezier(0.175,0.885,0.32,1.275)]',
          'group-disabled:after:bg-neutral/25 group-data-[state=unchecked]:after:scale-50 group-data-[state=unchecked]:after:opacity-0 motion-reduce:after:transition-none',
        )}
      />
    </RadioGroupPrimitive.Item>
  );
}

interface IRadioGroupFieldProps extends ComponentProps<'div'> {
  /** Control and text size. Defaults to the group's size, then `m`. */
  size?: TRadioSize;
  /** Id given to the radio so `RadioGroupLabel` can point at it. Generated when omitted. */
  id?: string;
  /** Dims the label block and disables the radio inside. */
  disabled?: boolean;
  /** Error state for the radio inside. */
  error?: boolean;
}

/** Controls a click on the row passes by: they handle their own clicks. */
const INTERACTIVE = 'button, a, input, select, textarea, label, [role=radio]';

/**
 * Layout for a radio with its label and description. Wrap `RadioGroupItem` and
 * `RadioGroupContent`. As in UX4G, where the row is a `<label>`, a click anywhere on the
 * row selects the option.
 */
function RadioGroupField({
  className,
  size,
  id,
  disabled,
  error,
  onClick,
  ...props
}: IRadioGroupFieldProps) {
  const group = useContext(RADIO_GROUP_CONTEXT);
  const generatedId = useId();
  const [descriptionIds, setDescriptionIds] = useState<string[]>([]);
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
      descriptionIds,
      addDescription,
      removeDescription,
    }),
    [
      resolvedId,
      resolvedSize,
      resolvedDisabled,
      resolvedError,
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
      event.currentTarget.querySelector<HTMLButtonElement>('button[role=radio]')?.click();
    },
    [onClick],
  );

  return (
    <RADIO_FIELD_CONTEXT.Provider value={context}>
      {/* eslint-disable-next-line eslint-frontend-rules/no-focusable-non-interactive-elements -- a pointer convenience, as 3.4's row <label>: the radio inside stays the one keyboard target */}
      <div
        data-disabled={resolvedDisabled ? '' : undefined}
        className={cn(RADIO_FIELD_VARIANTS({ size: resolvedSize ?? 'm' }), className)}
        onClick={handleClick}
        {...props}
      />
    </RADIO_FIELD_CONTEXT.Provider>
  );
}

/** Text block next to the control: holds `RadioGroupLabel` and `RadioGroupDescription`. */
function RadioGroupContent({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'group-data-[disabled]/radio-field:[&_*]:text-neutral/25 flex flex-1 flex-col items-start justify-center gap-1 group-data-[disabled]/radio-field:opacity-60',
        className,
      )}
      {...props}
    />
  );
}

interface IRadioGroupLabelProps extends ComponentProps<'label'> {
  /**
   * Shows the required marker after the label. It is visual only: a single radio can't be
   * required, so set `required` on the `RadioGroup` (announced as `aria-required`).
   */
  required?: boolean;
  /** Icon shown after the label text. */
  icon?: ReactNode;
}

/** Label for the radio. Clicking it selects the option. The required marker and icon follow the text. */
function RadioGroupLabel({
  className,
  required,
  icon,
  children,
  htmlFor,
  ...props
}: IRadioGroupLabelProps) {
  const field = useContext(RADIO_FIELD_CONTEXT);
  const group = useContext(RADIO_GROUP_CONTEXT);
  const size = field?.size ?? group?.size ?? 'm';

  return (
    <label
      htmlFor={htmlFor ?? field?.id}
      className={cn(
        RADIO_LABEL_VARIANTS({ size }),
        'group-data-[disabled]/radio-field:cursor-not-allowed',
        className,
      )}
      {...props}
    >
      {children}
      {/* eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- decorative marker inside the label; it inherits the label's type */}
      {required && <span aria-hidden>*</span>}
      {icon && (
        // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- icon box, no text
        <span aria-hidden className={RADIO_LABEL_ICON_VARIANTS({ size })}>
          {icon}
        </span>
      )}
    </label>
  );
}

interface IRadioGroupDescriptionProps extends Omit<ComponentProps<'span'>, 'id'> {
  /** Tone of the text and its icon. Defaults to `helper`. */
  status?: TRadioStatus;
}

/**
 * Helper, error, warning, success or info text under the label. Linked to the radio
 * with `aria-describedby`; a field can hold more than one.
 */
function RadioGroupDescription({
  className,
  status = 'helper',
  children,
  ...props
}: IRadioGroupDescriptionProps) {
  const field = useContext(RADIO_FIELD_CONTEXT);
  const group = useContext(RADIO_GROUP_CONTEXT);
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
      className={cn(RADIO_DESCRIPTION_VARIANTS({ size, status }), className)}
      {...props}
    >
      <Icon aria-hidden className='shrink-0' />
      {children}
    </span>
  );
}

export {
  RadioGroup,
  RadioGroupContent,
  RadioGroupDescription,
  RadioGroupField,
  RadioGroupItem,
  RadioGroupLabel,
};
