'use client';

import * as SwitchPrimitive from '@radix-ui/react-switch';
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
 * UX4G 3.4 toggle (ux4g-switch). Track x thumb, in px:
 *   s 32x18 / 14, m 40x22 / 18 (the base values, used when no size is given),
 *   l 48x28 / 22. The thumb sits 2px in from the track edge (3px at l) and
 *   slides by its own diameter minus the inset (14, 18, 20).
 * UX4G's CSS defines .ux4g-switch-m twice: the second block sits inside
 * @media (max-width: 768px) and gives m the l values (track, thumb, gap, type,
 * icons) on small screens. Measured on the UX4G sizes story: m is 40x22 at
 * 1280px wide and 48x28 at 375px. The [@media(max-width:768px)] classes below
 * copy that.
 * Off track is neutral-200, on track is primary (primary-700 on hover). The
 * thumb is neutral-50 with the l1 shadow, neutral-300 while pressed. Disabled
 * uses a neutral-200 track and a faded thumb, and the label block drops to 60%.
 * Focus ring: 1px gap + 2px primary at s and m, 2px + 4px (shadow-focus-ring) at l.
 * Label / description type: s 12/16 + 12/16, m 14/18 + 12/16, l 16/20 + 14/18.
 * Gap between control and text: 4px (s), 8px (m), 12px (l).
 */
const TOGGLE_VARIANTS = cva(
  'peer group relative inline-flex shrink-0 cursor-pointer items-center rounded-full bg-neutral-200 transition-[background-color,box-shadow] duration-200 ease-in-out data-[state=checked]:bg-primary data-[state=checked]:enabled:hover:bg-primary-700 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:data-[state=checked]:bg-neutral-200',
  {
    variants: {
      size: {
        s: 'h-[18px] w-8 focus-visible:shadow-[0_0_0_1px_var(--neutral-50),0_0_0_2px_var(--primary)]',
        m: 'h-[22px] w-10 focus-visible:shadow-[0_0_0_1px_var(--neutral-50),0_0_0_2px_var(--primary)] [@media(max-width:768px)]:h-7 [@media(max-width:768px)]:w-12',
        l: 'h-7 w-12 focus-visible:shadow-focus-ring',
      },
    },
    defaultVariants: {
      size: 'm',
    },
  },
);

const TOGGLE_THUMB_VARIANTS = cva(
  'bg-neutral-50 pointer-events-none absolute top-1/2 block -translate-y-1/2 rounded-full shadow-[0_1px_2px_0_rgb(0_0_0/0.04),0_1px_2px_0_rgb(0_0_0/0.04)] transition-[translate,background-color] duration-200 ease-in-out group-enabled:group-active:bg-neutral-300 group-disabled:bg-neutral/25',
  {
    variants: {
      size: {
        s: 'size-3.5 left-0.5 data-[state=checked]:translate-x-3.5',
        m: 'size-[18px] left-0.5 data-[state=checked]:translate-x-[18px] [@media(max-width:768px)]:size-[22px] [@media(max-width:768px)]:left-[3px] [@media(max-width:768px)]:data-[state=checked]:translate-x-5',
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
        m: 'gap-2 [@media(max-width:768px)]:gap-3',
        l: 'gap-3',
      },
    },
    defaultVariants: {
      size: 'm',
    },
  },
);

const TOGGLE_LABEL_VARIANTS = cva('text-neutral inline-flex cursor-pointer items-center gap-1', {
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
});

const TOGGLE_DESCRIPTION_VARIANTS = cva('inline-flex items-center gap-1', {
  variants: {
    size: {
      s: 'text-xs leading-4 [&>svg]:size-3.5',
      m: 'text-xs leading-4 [&>svg]:size-4 [@media(max-width:768px)]:text-sm [@media(max-width:768px)]:leading-[18px] [@media(max-width:768px)]:[&>svg]:size-[18px]',
      l: 'text-sm leading-[18px] [&>svg]:size-[18px]',
    },
    status: {
      helper: 'text-neutral-700',
      error: 'text-error-800 [&>svg]:text-error',
      warning: 'text-warning-800 [&>svg]:text-warning',
      success: 'text-success-800 [&>svg]:text-success',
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
} as const;

type TToggleSize = NonNullable<VariantProps<typeof TOGGLE_VARIANTS>['size']>;
type TToggleStatus = keyof typeof DESCRIPTION_ICONS;

interface IToggleFieldContext {
  id: string;
  size: TToggleSize;
  disabled: boolean;
  descriptionId: string | undefined;
  setDescriptionId: (id: string | undefined) => void;
}

const TOGGLE_FIELD_CONTEXT = createContext<IToggleFieldContext | null>(null);

interface IToggleProps
  extends Omit<ComponentProps<typeof SwitchPrimitive.Root>, 'children'>,
    VariantProps<typeof TOGGLE_VARIANTS> {}

/**
 * On/off control for a single setting. Built on the Radix Switch primitive.
 * Inside a `ToggleField` it picks up the field's size, id, disabled state and
 * description automatically.
 */
function Toggle({ className, size, id, disabled, ...props }: IToggleProps) {
  const field = useContext(TOGGLE_FIELD_CONTEXT);
  const resolvedSize = size ?? field?.size ?? 'm';

  return (
    <SwitchPrimitive.Root
      id={id ?? field?.id}
      disabled={disabled ?? field?.disabled}
      aria-describedby={field?.descriptionId}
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
  /** Puts the control after the text instead of before it. */
  reverse?: boolean;
}

/** Layout for a toggle with its label and description. Wrap `Toggle`, `ToggleLabel` and `ToggleDescription`. */
function ToggleField({
  className,
  size = 'm',
  id,
  disabled = false,
  reverse = false,
  ...props
}: IToggleFieldProps) {
  const generatedId = useId();
  const [descriptionId, setDescriptionId] = useState<string | undefined>();
  const resolvedId = id ?? generatedId;
  const context = useMemo(
    () => ({ id: resolvedId, size, disabled, descriptionId, setDescriptionId }),
    [resolvedId, size, disabled, descriptionId],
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
  /** Shows the required marker after the label. */
  required?: boolean;
  /** Icon shown before the label text. */
  icon?: ReactNode;
}

/** Label for the toggle. Clicking it toggles the control. The required marker and icon follow the text, as in UX4G. */
function ToggleLabel({
  className,
  required,
  icon,
  children,
  htmlFor,
  ...props
}: IToggleLabelProps) {
  const field = useContext(TOGGLE_FIELD_CONTEXT);
  const size = field?.size ?? 'm';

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
            'inline-flex shrink-0 items-center justify-center',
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

interface IToggleDescriptionProps extends Omit<ComponentProps<'span'>, 'id'> {
  /** Tone of the text and its icon. Defaults to `helper`. */
  status?: TToggleStatus;
}

/** Helper, error, warning or success text under the label. Linked to the toggle with `aria-describedby`. */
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
        TOGGLE_DESCRIPTION_VARIANTS({ size, status }),
        className,
      )}
      {...props}
    >
      <Icon aria-hidden className='shrink-0' />
      {children}
    </Label2>
  );
}

/** Rounded card holding `ToggleListItem` rows, as in the UX4G list-switch pattern. */
function ToggleList({ className, ...props }: ComponentProps<'ul'>) {
  return (
    <ul
      className={cn(
        'bg-neutral-0 m-0 list-none rounded-lg py-3 pl-0 shadow-[0_4px_8px_0_rgb(0_0_0/0.08),0_1px_2px_0_rgb(0_0_0/0.04)] [&>li]:m-0 [&>li]:p-0',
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

/** One row of a `ToggleList`: label at the start, `Toggle` at the end. */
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
    'flex min-h-10 w-full items-center justify-between gap-3 p-4 text-sm leading-5 text-neutral',
    rowToggles && !disabled && 'cursor-pointer active:bg-neutral-300',
    disabled && 'cursor-not-allowed opacity-60',
  );

  const toggle = <Toggle id={id} aria-labelledby={labelId} {...toggleProps} />;

  return (
    <li className={className} {...props}>
      {rowToggles ? (
        <label htmlFor={id} id={labelId} className={rowClass}>
          <Label2 className={INHERIT_TYPE}>{label}</Label2>
          {toggle}
        </label>
      ) : (
        <div className={rowClass}>
          <Label2 id={labelId} className={INHERIT_TYPE}>
            {label}
          </Label2>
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
