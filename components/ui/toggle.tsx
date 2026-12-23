'use client';

import * as SwitchPrimitive from '@radix-ui/react-switch';
import { cva, type VariantProps } from 'class-variance-authority';
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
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

import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 toggle (ux4g-switch). Track x thumb, in px:
 *   s 32x18 / 14, m 40x22 / 18 (the base values, used when no size is given),
 *   l 48x28 / 22. The thumb sits 2px in from the track edge (3px at l) and
 *   slides by its own diameter minus the inset (14, 18, 20).
 * UX4G's CSS defines .ux4g-switch-m twice: the second block sits inside
 * @media (max-width: 768px) and gives m the l values (track, thumb, gap, type,
 * icons) on small screens. Measured on the UX4G sizes story: m is 40x22 at
 * 1280px wide and 48x28 at 375px. The `mobile:` classes below copy that.
 * Off track: neutral-500, not UX4G's neutral-subtle (200). The off track is
 * the only boundary of the control, and 200 reads at about 1.3:1 on the page;
 * 500 is the lightest neutral that clears 3:1 (WCAG 1.4.11, see
 * docs/theming.md). On track is primary (the -hover token on hover). The
 * thumb is neutral-50 with shadow-l1 and UX4G's bg-neutral-emphasis while
 * pressed: neutral-300 light, 700 (#404040, our dark neutral-200) dark. Disabled
 * uses a neutral-200 track and a faded thumb, and the label block drops to 60%.
 * Focus ring: 1px gap + 2px primary at s and m, 2px + 4px (shadow-focus-ring) at l.
 * Label / description type: s 12/16 + 12/16, m 14/18 + 12/16, l 16/20 + 14/18.
 * Gap between control and text: 4px (s), 8px (m), 12px (l).
 */
const TOGGLE_VARIANTS = cva(
  'group relative inline-flex shrink-0 cursor-pointer items-center rounded-full bg-neutral-500 transition-[background-color,box-shadow] duration-200 ease-in-out motion-reduce:transition-none data-[state=checked]:bg-primary data-[state=checked]:enabled:hover:bg-primary-hover focus-visible:outline-hidden disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:data-[state=checked]:bg-neutral-200',
  {
    variants: {
      size: {
        s: 'h-[18px] w-8 focus-visible:shadow-[0_0_0_1px_var(--neutral-50),0_0_0_2px_var(--primary)]',
        m: 'h-[22px] w-10 focus-visible:shadow-[0_0_0_1px_var(--neutral-50),0_0_0_2px_var(--primary)] mobile:h-7 mobile:w-12',
        l: 'h-7 w-12 focus-visible:shadow-focus-ring',
      },
    },
    defaultVariants: {
      size: 'm',
    },
  },
);

const TOGGLE_THUMB_VARIANTS = cva(
  'bg-neutral-50 shadow-l1 pointer-events-none absolute top-1/2 block -translate-y-1/2 rounded-full transition-[translate,background-color] duration-200 ease-in-out motion-reduce:transition-none group-enabled:group-active:bg-neutral-300 dark:group-enabled:group-active:bg-neutral-200 group-disabled:bg-neutral/25',
  {
    variants: {
      size: {
        s: 'size-3.5 left-0.5 data-[state=checked]:translate-x-3.5',
        m: 'size-[18px] left-0.5 data-[state=checked]:translate-x-[18px] mobile:size-[22px] mobile:left-[3px] mobile:data-[state=checked]:translate-x-5',
        l: 'size-[22px] left-[3px] data-[state=checked]:translate-x-5',
      },
    },
    defaultVariants: {
      size: 'm',
    },
  },
);

const TOGGLE_FIELD_VARIANTS = cva(
  'group/toggle-field inline-flex items-center select-none data-[disabled]:cursor-not-allowed',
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

const TOGGLE_LABEL_VARIANTS = cva(
  'text-neutral inline-flex cursor-pointer items-center gap-1 whitespace-nowrap',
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

/** Label icon: 16, 20 and 24px, with m stepping up to 24px on small screens. */
const TOGGLE_LABEL_ICON_VARIANTS = cva('inline-flex shrink-0 items-center justify-center', {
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
});

const TOGGLE_DESCRIPTION_VARIANTS = cva(
  'inline-flex items-center gap-1 font-normal tracking-normal whitespace-nowrap',
  {
    variants: {
      size: {
        s: 'text-xs leading-4 [&>svg]:size-3.5',
        m: 'text-xs leading-4 [&>svg]:size-4 mobile:text-sm mobile:leading-[18px] mobile:[&>svg]:size-[18px]',
        l: 'text-sm leading-[18px] [&>svg]:size-[18px]',
      },
      status: {
        helper: 'text-neutral-700',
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
  },
);

const DESCRIPTION_ICONS = {
  helper: Info,
  error: CircleAlert,
  warning: TriangleAlert,
  success: CircleCheck,
  info: Info,
} as const;

type TToggleSize = NonNullable<VariantProps<typeof TOGGLE_VARIANTS>['size']>;
type TToggleStatus = keyof typeof DESCRIPTION_ICONS;

interface IToggleFieldContext {
  id: string;
  size: TToggleSize;
  disabled: boolean;
  required: boolean;
  /** Ids of every mounted `ToggleDescription`, in mount order. */
  descriptionIds: string[];
  addDescription: (id: string) => void;
  removeDescription: (id: string) => void;
  setLabelRequired: (required: boolean) => void;
}

const TOGGLE_FIELD_CONTEXT = createContext<IToggleFieldContext | null>(null);

interface IToggleProps
  extends Omit<ComponentProps<typeof SwitchPrimitive.Root>, 'children'>,
    VariantProps<typeof TOGGLE_VARIANTS> {}

/**
 * On/off control for a single setting. Built on the Radix Switch primitive.
 * Inside a `ToggleField` it picks up the field's size, id, disabled and
 * required state, and its descriptions (added to any `aria-describedby` you pass).
 */
function Toggle({
  className,
  size,
  id,
  disabled,
  required,
  'aria-describedby': ariaDescribedBy,
  ...props
}: IToggleProps) {
  const field = useContext(TOGGLE_FIELD_CONTEXT);
  const resolvedSize = size ?? field?.size ?? 'm';
  const describedBy =
    [ariaDescribedBy, ...(field?.descriptionIds ?? [])].filter(Boolean).join(' ') || undefined;

  return (
    <SwitchPrimitive.Root
      id={id ?? field?.id}
      disabled={disabled ?? field?.disabled}
      required={required ?? field?.required}
      aria-describedby={describedBy}
      className={cn(TOGGLE_VARIANTS({ size: resolvedSize }), className)}
      {...props}
    >
      <SwitchPrimitive.Thumb className={TOGGLE_THUMB_VARIANTS({ size: resolvedSize })} />
    </SwitchPrimitive.Root>
  );
}

interface IToggleFieldProps extends ComponentProps<'div'> {
  /** Control and text size. Defaults to `m`. */
  size?: TToggleSize;
  /** Id given to the toggle so `ToggleLabel` can point at it. Generated when omitted. */
  id?: string;
  /** Dims the label block and disables the toggle inside. */
  disabled?: boolean;
  /** Marks the toggle inside as required. `ToggleLabel required` does the same. */
  required?: boolean;
  /** Puts the control after the text instead of before it. */
  reverse?: boolean;
}

/** Layout for a toggle with its label and description. Wrap `Toggle`, `ToggleLabel` and `ToggleDescription`. */
function ToggleField({
  className,
  size = 'm',
  id,
  disabled = false,
  required = false,
  reverse = false,
  ...props
}: IToggleFieldProps) {
  const generatedId = useId();
  const [descriptionIds, setDescriptionIds] = useState<string[]>([]);
  const [labelRequired, setLabelRequired] = useState(false);
  const resolvedId = id ?? generatedId;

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
      size,
      disabled,
      required: required || labelRequired,
      descriptionIds,
      addDescription,
      removeDescription,
      setLabelRequired,
    }),
    [
      resolvedId,
      size,
      disabled,
      required,
      labelRequired,
      descriptionIds,
      addDescription,
      removeDescription,
    ],
  );

  return (
    <TOGGLE_FIELD_CONTEXT.Provider value={context}>
      <div
        data-disabled={disabled ? '' : undefined}
        className={cn(TOGGLE_FIELD_VARIANTS({ size }), reverse && 'flex-row-reverse', className)}
        {...props}
      />
    </TOGGLE_FIELD_CONTEXT.Provider>
  );
}

/** Text block next to the control: holds `ToggleLabel` and `ToggleDescription`. */
function ToggleContent({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'inline-flex cursor-default flex-col items-start justify-center gap-1 group-data-[disabled]/toggle-field:opacity-60',
        className,
      )}
      {...props}
    />
  );
}

interface IToggleLabelProps extends ComponentProps<'label'> {
  /** Shows the required marker and sets `required` (`aria-required`) on the field's toggle. */
  required?: boolean;
  /** Icon shown after the label text (and after the required marker). */
  icon?: ReactNode;
}

/** Label for the toggle. Clicking it toggles the control. The required marker and icon follow the text, as in UX4G. */
function ToggleLabel({
  className,
  required = false,
  icon,
  children,
  htmlFor,
  ...props
}: IToggleLabelProps) {
  const field = useContext(TOGGLE_FIELD_CONTEXT);
  const size = field?.size ?? 'm';
  const setLabelRequired = field?.setLabelRequired;

  useEffect(() => {
    setLabelRequired?.(required);
    return () => setLabelRequired?.(false);
  }, [required, setLabelRequired]);

  return (
    <label
      htmlFor={htmlFor ?? field?.id}
      className={cn(
        TOGGLE_LABEL_VARIANTS({ size }),
        'group-data-[disabled]/toggle-field:cursor-not-allowed',
        className,
      )}
      {...props}
    >
      {children}
      {/* eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- decorative marker inside the label; it inherits the label's type */}
      {required && <span aria-hidden>*</span>}
      {icon && (
        // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- icon box, no text
        <span aria-hidden className={TOGGLE_LABEL_ICON_VARIANTS({ size })}>
          {icon}
        </span>
      )}
    </label>
  );
}

interface IToggleDescriptionProps extends Omit<ComponentProps<'span'>, 'id'> {
  /** Tone of the text and its icon. Defaults to `helper`. */
  status?: TToggleStatus;
}

/**
 * Helper, error, warning, success or info text under the label. Linked to the
 * toggle with `aria-describedby`; a field can hold more than one.
 */
function ToggleDescription({
  className,
  status = 'helper',
  children,
  ...props
}: IToggleDescriptionProps) {
  const field = useContext(TOGGLE_FIELD_CONTEXT);
  const generatedId = useId();
  const size = field?.size ?? 'm';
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
      className={cn(TOGGLE_DESCRIPTION_VARIANTS({ size, status }), className)}
      {...props}
    >
      <Icon aria-hidden className='shrink-0' />
      {children}
    </span>
  );
}

/** Rounded card holding `ToggleListItem` rows, as in the UX4G list-switch pattern. */
function ToggleList({ className, ...props }: ComponentProps<'ul'>) {
  return (
    <ul
      className={cn(
        'bg-neutral-0 shadow-l2 m-0 list-none rounded-md py-3 pl-0 [&>li]:m-0 [&>li]:p-0',
        className,
      )}
      {...props}
    />
  );
}

interface IToggleListItemProps extends Omit<ComponentProps<'li'>, 'onChange'> {
  /** Text shown at the start of the row. */
  label: ReactNode;
  /** When true (default) the whole row toggles. When false only the toggle does. */
  rowToggles?: boolean;
  /** Props passed to the `Toggle` at the end of the row. */
  toggleProps?: Omit<IToggleProps, 'id' | 'aria-labelledby'>;
}

/**
 * One row of a `ToggleList`: label at the start, `Toggle` at the end. Rows
 * follow `.ux4g-list-default .ux4g-list-item-row` in a `.ux4g-list-switch`:
 * neutral-subtle on hover, neutral-emphasis while pressed (neutral-300, dark
 * neutral-200, as in List and Button), the default cursor, and
 * disabled text with no pointer events when the toggle is disabled.
 */
function ToggleListItem({
  className,
  label,
  rowToggles = true,
  toggleProps,
  ...props
}: IToggleListItemProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const disabled = toggleProps?.disabled;
  const rowClass = cn(
    'text-neutral flex min-h-10 w-full cursor-auto items-center justify-between gap-3 p-4 text-sm leading-5 transition-colors motion-reduce:transition-none',
    disabled
      ? 'text-neutral/25 pointer-events-none'
      : 'hover:bg-neutral-subtle active:bg-neutral-300 dark:active:bg-neutral-200',
  );

  const toggle = <Toggle id={id} aria-labelledby={labelId} {...toggleProps} />;

  return (
    <li className={className} {...props}>
      {rowToggles ? (
        <label htmlFor={id} id={labelId} className={rowClass}>
          {/* eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- row text inherits the row's 3.4 list type */}
          <span>{label}</span>
          {toggle}
        </label>
      ) : (
        <div className={rowClass}>
          {/* eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- row text inherits the row's 3.4 list type */}
          <span id={labelId}>{label}</span>
          {toggle}
        </div>
      )}
    </li>
  );
}

export {
  Toggle,
  ToggleContent,
  ToggleDescription,
  ToggleField,
  ToggleLabel,
  ToggleList,
  ToggleListItem,
};
