'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { X } from 'lucide-react';
import { ComponentProps, MouseEvent, ReactNode, useState } from 'react';

import { Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 chips. Every chip is 4px radius, 1px border, 14px text, 0 8px padding and an
 * 4px gap; heights are min-height: s 28px, m 32px, and xs 20px (input only, 12px text and
 * 4px padding). Light/dark are mapped from the 3.4 semantic backgrounds:
 * - filter: neutral fill and neutral-300 border; hover neutral-200 fill and neutral-200 border;
 *   selected is a primary-100 fill, primary text and a primary-300 border (multi select).
 * - choice: same resting look with the l1 shadow on hover (black 4%, 20% in dark); selected is a solid primary fill with
 *   inverse text (single select).
 * - input: neutral fill, neutral-200 border, a trailing remove icon (20px, 16px for xs).
 * Disabled is a neutral-200 fill, neutral-200 border and 25% text for all three.
 */
const CHIP_VARIANTS = cva(
  'inline-flex w-fit items-center gap-1 rounded-[0.25rem] border border-neutral-300 bg-neutral-50 px-2 text-[0.875rem] leading-5 whitespace-nowrap text-neutral outline-none transition-[color,background-color,border-color,box-shadow] duration-200 ease-in-out focus-visible:shadow-focus-ring [&>svg]:shrink-0',
  {
    variants: {
      type: {
        filter:
          'cursor-pointer hover:border-neutral-200 hover:bg-neutral-200 dark:hover:bg-neutral-100 data-[selected]:border-primary-300 data-[selected]:bg-primary-100 data-[selected]:text-primary data-[selected]:hover:border-primary-100 data-[selected]:hover:bg-primary-100 dark:data-[selected]:hover:bg-primary-100',
        choice:
          'cursor-pointer [--chip-l1:rgb(0_0_0/0.04)] hover:shadow-[0_1px_2px_0_var(--chip-l1),0_1px_2px_0_var(--chip-l1)] dark:[--chip-l1:rgb(0_0_0/0.2)] data-[selected]:bg-primary data-[selected]:text-primary-foreground data-[selected]:hover:border-neutral-50',
        input: 'border-neutral-200',
      },
      size: {
        xs: 'min-h-5 px-1 text-xs',
        s: 'min-h-7',
        m: 'min-h-8',
      },
    },
    defaultVariants: {
      type: 'filter',
      size: 'm',
    },
  },
);

const DISABLED_CLASSES =
  'pointer-events-none cursor-not-allowed border-neutral-200 bg-neutral-200 text-neutral-900/25 dark:bg-neutral-100';

interface IChipBaseProps
  extends Omit<ComponentProps<'button'>, 'color' | 'type' | 'onChange'>,
    Omit<VariantProps<typeof CHIP_VARIANTS>, 'type' | 'size'> {
  /** Leading icon (16px). */
  icon?: ReactNode;
}

interface ISelectableChipProps extends IChipBaseProps {
  /** `filter` is a multi-select toggle, `choice` a single-select toggle. */
  type?: 'filter' | 'choice';
  size?: 's' | 'm';
  /** Controlled selected state. */
  selected?: boolean;
  /** Initial selected state when uncontrolled. */
  defaultSelected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  onRemove?: never;
}

interface IInputChipProps extends IChipBaseProps {
  /** `input` is a value token with a trailing remove icon. */
  type: 'input';
  size?: 'xs' | 's' | 'm';
  /** Shows the remove icon and is called when it is pressed. */
  onRemove?: () => void;
  /** Accessible name of the remove button. Defaults to `Remove`. */
  removeLabel?: string;
  selected?: never;
  defaultSelected?: never;
  onSelectedChange?: never;
}

type IChipProps = ISelectableChipProps | IInputChipProps;

/** Every prop of both chip kinds, for reading inside the component. */
interface IChipFlatProps extends IChipBaseProps {
  type?: 'filter' | 'choice' | 'input';
  size?: 'xs' | 's' | 'm';
  selected?: boolean;
  defaultSelected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  onRemove?: () => void;
  removeLabel?: string;
}

/** Undoes Label2's own type so text and icons keep the chip's size and weight. */
const INHERIT_TYPE = 'text-[length:inherit] leading-[inherit] font-[inherit] tracking-normal';

/**
 * A compact chip (UX4G 3.4 Chip).
 *
 * - `type`: filter (multi select), choice (single select), input (removable value)
 * - `size`: s, m; and xs for input chips
 * - `selected` / `defaultSelected` / `onSelectedChange` for filter and choice chips
 * - `onRemove` shows the remove icon of an input chip
 */
function Chip(props: IChipProps) {
  const {
    className,
    type = 'filter',
    size = 'm',
    icon,
    disabled,
    children,
    selected: selectedProp,
    defaultSelected,
    onSelectedChange,
    onRemove,
    removeLabel,
    onClick,
    ...rest
  } = props as IChipFlatProps;

  const [internalSelected, setInternalSelected] = useState(defaultSelected ?? false);
  const isControlled = selectedProp !== undefined;
  const selected = isControlled ? selectedProp : internalSelected;

  const classes = cn(CHIP_VARIANTS({ type, size }), disabled && DISABLED_CLASSES, className);
  const leadingIcon = icon ? (
    <Label2
      aria-hidden='true'
      className={cn(INHERIT_TYPE, 'inline-flex size-4 items-center justify-center [&>svg]:size-4')}
    >
      {icon}
    </Label2>
  ) : null;

  if (type === 'input') {
    const handleRemove = (e: MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      if (!disabled) onRemove?.();
    };
    return (
      <div
        data-slot='chip'
        data-type='input'
        data-disabled={disabled || undefined}
        className={classes}
        {...(rest as ComponentProps<'div'>)}
      >
        {leadingIcon}
        <Label2 className={INHERIT_TYPE}>{children}</Label2>
        {onRemove && (
          <button
            type='button'
            onClick={handleRemove}
            disabled={disabled}
            aria-label={removeLabel ?? 'Remove'}
            className='focus-visible:shadow-focus-ring inline-flex cursor-pointer items-center justify-center rounded-[0.25rem] outline-none hover:bg-neutral-200 disabled:pointer-events-none dark:hover:bg-neutral-100'
          >
            <X aria-hidden='true' className={size === 'xs' ? 'size-4' : 'size-5'} />
          </button>
        )}
      </div>
    );
  }

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    const next = !selected;
    if (!isControlled) setInternalSelected(next);
    onSelectedChange?.(next);
  };

  return (
    <button
      type='button'
      data-slot='chip'
      data-type={type}
      data-selected={selected || undefined}
      aria-pressed={selected}
      disabled={disabled}
      className={classes}
      onClick={handleClick}
      {...rest}
    >
      {leadingIcon}
      <Label2 className={INHERIT_TYPE}>{children}</Label2>
    </button>
  );
}

export { Chip, CHIP_VARIANTS };
