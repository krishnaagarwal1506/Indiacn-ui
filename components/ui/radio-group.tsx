'use client';

import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import { cva, type VariantProps } from 'class-variance-authority';
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import {
  ComponentProps,
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
} from 'react';

import { Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 radio (ux4g-radio). The mark is a circle with a 1px border, and its size is
 * s 16, m 20 (the base, used when no size is given) or l 24px, with a dot of 50% of the
 * mark. UX4G's CSS defines .ux4g-radio-m twice: the second block sits inside
 * @media (max-width: 768px) and gives m the l values (mark, gap, label 16/20,
 * description 14/18, icons) on small screens. The [@media(max-width:768px)] classes
 * below copy that.
 * Unchecked: neutral-50 fill, neutral-200 border; hover neutral-200 fill with a
 * neutral-300 border; pressed neutral-300 fill with a neutral-400 border (no ring).
 * Checked: primary fill and border with a light dot, primary-700 on hover
 * and primary-800 pressed. Hover and pressed also follow the whole field row (label
 * and description), as in UX4G where the hover target is the row.
 * Error: a red-600 border on the unchecked mark, red-200 hover fill and a red focus ring;
 * all three are !important in UX4G.
 * Disabled: neutral-200 fill, neutral-300 border, a faded dot; the label block drops
 * to 60% and its text to neutral/25.
 * Focus ring: 2px gap + 2px primary (shadow-focus-ring), in place of the mark's l1 shadow
 * (0 1px 2px black at 4%, 20% in dark, twice), which every other state keeps.
 * The required marker has no colour of its own in UX4G's radio, so it follows the label.
 * Label / description type: s 12/16 + 12/16, m 14/18 + 12/16, l 16/20 + 14/18.
 * Gap between control and text: 4px (s), 8px (m), 12px (l). Label weight is 500.
 * The mark and the text block are top-aligned (align-items: flex-start), as in UX4G.
 */
const RADIO_ITEM_VARIANTS = cva(
  [
    'group peer relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border',
    'transition-[color,background-color,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] focus-visible:outline-none focus-visible:shadow-focus-ring',
    // 3.4 l1 elevation on the mark
    '[--radio-l1:rgb(0_0_0/0.04)] dark:[--radio-l1:rgb(0_0_0/0.2)] shadow-[0_1px_2px_0_var(--radio-l1),0_1px_2px_0_var(--radio-l1)]',
    // checked is the base look; unchecked overrides it
    'border-primary bg-primary text-neutral-50',
    'hover:border-primary-700 hover:bg-primary-700 group-hover/radio-field:border-primary-700 group-hover/radio-field:bg-primary-700',
    // 3.4 dark: hover fill primary-400 (#8670ff) under a primary-200 (#c0b3ff) border
    'dark:hover:bg-primary-500 dark:group-hover/radio-field:bg-primary-500',
    'active:border-primary-800 active:bg-primary-800 group-active/radio-field:border-primary-800 group-active/radio-field:bg-primary-800',
    'dark:active:border-primary-700 dark:active:bg-primary-700 dark:group-active/radio-field:border-primary-700 dark:group-active/radio-field:bg-primary-700',
    'data-[state=unchecked]:border-neutral-200 data-[state=unchecked]:bg-neutral-50',
    'data-[state=unchecked]:hover:border-neutral-300 data-[state=unchecked]:hover:bg-neutral-200 data-[state=unchecked]:group-hover/radio-field:border-neutral-300 data-[state=unchecked]:group-hover/radio-field:bg-neutral-200',
    'dark:data-[state=unchecked]:hover:border-neutral-200 dark:data-[state=unchecked]:hover:bg-neutral-100 dark:data-[state=unchecked]:group-hover/radio-field:border-neutral-200 dark:data-[state=unchecked]:group-hover/radio-field:bg-neutral-100',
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
        m: 'size-5 [@media(max-width:768px)]:size-6',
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
        m: 'gap-2 [@media(max-width:768px)]:gap-3',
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
        m: 'text-sm leading-[18px] [@media(max-width:768px)]:text-base [@media(max-width:768px)]:leading-5',
        l: 'text-base leading-5',
      },
    },
    defaultVariants: {
      size: 'm',
    },
  },
);

const RADIO_DESCRIPTION_VARIANTS = cva('flex items-start gap-1', {
  variants: {
    size: {
      s: 'text-xs leading-4 [&>svg]:size-3.5',
      m: 'text-xs leading-4 [&>svg]:size-4 [@media(max-width:768px)]:text-sm [@media(max-width:768px)]:leading-[18px] [@media(max-width:768px)]:[&>svg]:size-[18px]',
      l: 'text-sm leading-[18px] [&>svg]:size-[18px]',
    },
    status: {
      helper: 'text-neutral-700 [&>svg]:text-neutral-700',
      // 3.4 dark: text is the status base colour and the icon the -600 step of the light scale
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
  descriptionId: string | undefined;
  setDescriptionId: (id: string | undefined) => void;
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
 * it picks up the field's size, id, error and disabled state and description. Otherwise
 * it follows the group's size, error and disabled state.
 */
function RadioGroupItem({ className, size, id, disabled, error, ...props }: IRadioGroupItemProps) {
  const field = useContext(RADIO_FIELD_CONTEXT);
  const group = useContext(RADIO_GROUP_CONTEXT);
  const resolvedSize = size ?? field?.size ?? group?.size ?? 'm';
  const resolvedDisabled = disabled ?? field?.disabled ?? group?.disabled;
  const resolvedError = (error ?? field?.error ?? group?.error) && !resolvedDisabled;

  return (
    <RadioGroupPrimitive.Item
      id={id ?? field?.id}
      disabled={resolvedDisabled}
      aria-describedby={field?.descriptionId}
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
          'group-disabled:after:bg-neutral/25 group-data-[state=unchecked]:after:scale-50 group-data-[state=unchecked]:after:opacity-0',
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

/** Layout for a radio with its label and description. Wrap `RadioGroupItem` and `RadioGroupContent`. */
function RadioGroupField({
  className,
  size,
  id,
  disabled,
  error,
  ...props
}: IRadioGroupFieldProps) {
  const group = useContext(RADIO_GROUP_CONTEXT);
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
    <RADIO_FIELD_CONTEXT.Provider value={context}>
      <div
        data-disabled={resolvedDisabled ? '' : undefined}
        className={cn(RADIO_FIELD_VARIANTS({ size: resolvedSize ?? 'm' }), className)}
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
  /** Shows the required marker after the label. */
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
      {required && (
        <Label2 aria-hidden className={INHERIT_TYPE}>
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

interface IRadioGroupDescriptionProps extends Omit<ComponentProps<'span'>, 'id'> {
  /** Tone of the text and its icon. Defaults to `helper`. */
  status?: TRadioStatus;
}

/** Helper, error, warning, success or info text under the label. Linked to the radio with `aria-describedby`. */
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
        RADIO_DESCRIPTION_VARIANTS({ size, status }),
        className,
      )}
      {...props}
    >
      <Icon aria-hidden className='shrink-0' />
      {children}
    </Label2>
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
