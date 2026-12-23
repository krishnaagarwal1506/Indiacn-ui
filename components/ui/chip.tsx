'use client';

import { cva } from 'class-variance-authority';
import { X } from 'lucide-react';
import {
  ComponentProps,
  createContext,
  KeyboardEvent,
  MouseEvent,
  ReactNode,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 chips. Every chip is 4px radius, 1px border, 14px text, 0 8px padding and an
 * 4px gap; heights are min-height: s 28px, m 32px, and xs 20px (input only, 12px text and
 * 4px padding). Light/dark are mapped from the 3.4 semantic backgrounds:
 * - filter: neutral fill and neutral-300 border; hover neutral-subtle fill and neutral-200
 *   border; selected is a primary-100 fill, primary text and a primary-300 border.
 * - choice: same resting look with the l1 shadow on hover; selected is a solid primary fill
 *   with inverse text.
 * - input: neutral fill, neutral-200 border, a trailing remove icon (20px, 16px for xs).
 * Disabled is a neutral-subtle fill, neutral-200 border and 25% text for all three, and it
 * wins over selected (as 3.4's `[disabled]` rule does): a disabled chip never gets
 * `data-selected`, so none of the selected classes apply.
 * Transition: 3.4's .22s cubic-bezier(.25,.8,.25,1) on background and border only, off
 * under prefers-reduced-motion.
 */
const CHIP_VARIANTS = cva(
  'inline-flex w-fit items-center gap-1 rounded-[0.25rem] border border-neutral-300 bg-neutral-50 px-2 text-[0.875rem] leading-5 whitespace-nowrap text-neutral transition-[background-color,border-color] duration-[220ms] ease-[cubic-bezier(.25,.8,.25,1)] focus-visible:shadow-focus-ring focus-visible:outline-hidden motion-reduce:transition-none [&>svg]:shrink-0',
  {
    variants: {
      type: {
        filter:
          'cursor-pointer hover:border-neutral-200 hover:bg-neutral-subtle data-[selected]:border-primary-300 data-[selected]:bg-primary-100 data-[selected]:text-primary data-[selected]:hover:border-primary-100 data-[selected]:hover:bg-primary-100',
        choice:
          'cursor-pointer hover:shadow-l1 data-[selected]:bg-primary data-[selected]:text-primary-foreground data-[selected]:hover:border-neutral-50',
        input: 'border-neutral-200',
      },
      size: {
        xs: 'min-h-5 px-1 text-xs',
        s: 'min-h-7',
        m: 'min-h-8',
        /** 3.4 chip-group chips: 32px, 36px from 768px up. */
        group: 'min-h-8 min-[768px]:min-h-9',
      },
    },
    defaultVariants: {
      type: 'filter',
      size: 'm',
    },
  },
);

const DISABLED_CLASSES =
  'pointer-events-none cursor-not-allowed border-neutral-200 bg-neutral-subtle text-neutral-900/25';

/** Chips that can be focused after a sibling is removed: an enabled chip button or remove button. */
const FOCUSABLE_IN_CHIP = 'button:not(:disabled)';

type TChipGroupType = 'filter' | 'choice';

interface IChipGroupContext {
  type: TChipGroupType;
  isSelected: (value: string) => boolean;
  toggle: (value: string) => void;
  disabled?: boolean;
}

const CHIP_GROUP_CONTEXT = createContext<IChipGroupContext | null>(null);

interface IChipSharedProps {
  /** Leading icon (16px). */
  icon?: ReactNode;
}

interface ISelectableChipProps
  extends Omit<ComponentProps<'button'>, 'color' | 'type' | 'onChange' | 'value'>,
    IChipSharedProps {
  /** `filter` is a multi-select toggle, `choice` a single-select toggle. */
  type?: TChipGroupType;
  /** Defaults to `m`, or the 3.4 group height inside a `ChipGroup`. */
  size?: 's' | 'm';
  /** Controlled selected state. Ignored inside a `ChipGroup`, which owns selection. */
  selected?: boolean;
  /** Initial selected state when uncontrolled. */
  defaultSelected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  /** Identifies the chip inside a `ChipGroup`. */
  value?: string;
  /** Trailing count, shown as a primary digit badge (3.4 chip group). */
  count?: number;
}

interface IInputChipProps extends Omit<ComponentProps<'div'>, 'color'>, IChipSharedProps {
  /** `input` is a value token with a trailing remove icon. */
  type: 'input';
  size?: 'xs' | 's' | 'm';
  disabled?: boolean;
  /**
   * Shows the remove icon and is called when it is pressed. If the chip then unmounts,
   * focus moves to the next chip (or the previous one when it was the last).
   */
  onRemove?: () => void;
  /** Accessible name of the remove button. Defaults to `Remove`. */
  removeLabel?: string;
}

type IChipProps = ISelectableChipProps | IInputChipProps;

/**
 * After a remove, finds where focus should go: the first focusable element of the next
 * chip, else of the previous chip, among the chips of the same container. A chip wrapped in
 * a list item counts its list as the container, so `<ul><li><Chip /></li>…</ul>` works too.
 */
function findFocusAfterRemove(chip: HTMLElement): HTMLElement | null {
  const parent = chip.parentElement;
  const container =
    chip.closest('[data-slot="chip-group"]') ??
    (parent?.matches('li, [role="listitem"]') ? parent.parentElement : parent);
  if (!container) return null;
  const chips = Array.from(container.querySelectorAll<HTMLElement>('[data-slot="chip"]'));
  const index = chips.indexOf(chip);
  const focusableIn = (el: HTMLElement) =>
    el.matches(FOCUSABLE_IN_CHIP) ? el : el.querySelector<HTMLElement>(FOCUSABLE_IN_CHIP);
  for (const candidate of [...chips.slice(index + 1), ...chips.slice(0, index).reverse()]) {
    const target = focusableIn(candidate);
    if (target) return target;
  }
  return null;
}

/** An input chip: a value token with an optional remove button. */
function InputChip({
  className,
  size = 'm',
  icon,
  disabled,
  children,
  onRemove,
  removeLabel,
  type: _type,
  ...rest
}: IInputChipProps) {
  const chipRef = useRef<HTMLDivElement>(null);

  const handleRemove = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (disabled || !onRemove) return;
    const chip = chipRef.current;
    // Only a remove that had focus in this chip loses it (Safari, for one, does not focus a
    // clicked button, so a mouse remove can leave focus in the text input).
    const hadFocus = chip?.contains(document.activeElement) ?? false;
    const next = chip && hadFocus ? findFocusAfterRemove(chip) : null;
    onRemove();
    // Wait for the parent to re-render. Only move focus if this chip really went away and
    // focus fell to the page, so an onRemove that asks for confirmation first, or that moves
    // focus itself (e.g. to the input), keeps it where it is.
    requestAnimationFrame(() => {
      const lost = !document.activeElement || document.activeElement === document.body;
      if (chip && !chip.isConnected && lost && next?.isConnected) next.focus();
    });
  };

  return (
    <div
      ref={chipRef}
      data-slot='chip'
      data-type='input'
      data-disabled={disabled || undefined}
      className={cn(
        CHIP_VARIANTS({ type: 'input', size }),
        disabled && DISABLED_CLASSES,
        className,
      )}
      {...rest}
    >
      <ChipIcon icon={icon} />
      {/* eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- the chip's size variants set the 3.4 chip type, which the label inherits */}
      <span>{children}</span>
      {onRemove && (
        <button
          type='button'
          onClick={handleRemove}
          disabled={disabled}
          aria-label={removeLabel ?? 'Remove'}
          // The icon is 20px (16px at xs); the centred 24px pseudo-element is the hit area
          // (WCAG 2.5.8), so the 3.4 layout is unchanged.
          className='focus-visible:shadow-focus-ring hover:bg-neutral-subtle relative inline-flex cursor-pointer items-center justify-center rounded-[0.25rem] after:absolute after:top-1/2 after:left-1/2 after:size-6 after:-translate-x-1/2 after:-translate-y-1/2 focus-visible:outline-hidden disabled:pointer-events-none'
        >
          <X aria-hidden='true' className={size === 'xs' ? 'size-4' : 'size-5'} />
        </button>
      )}
    </div>
  );
}

/** The 16px leading icon box, hidden from assistive technology. */
function ChipIcon({ icon }: { icon?: ReactNode }) {
  if (!icon) return null;
  return (
    // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- icon box, no text
    <span
      aria-hidden='true'
      className='inline-flex size-4 items-center justify-center [&>svg]:size-4'
    >
      {icon}
    </span>
  );
}

/** A filter or choice chip: a toggle button, or a radio inside a choice `ChipGroup`. */
function SelectableChip({
  className,
  type: typeProp = 'filter',
  size: sizeProp,
  icon,
  disabled: disabledProp,
  children,
  selected: selectedProp,
  defaultSelected,
  onSelectedChange,
  onClick,
  value,
  count,
  ...rest
}: ISelectableChipProps) {
  const group = useContext(CHIP_GROUP_CONTEXT);
  const [internalSelected, setInternalSelected] = useState(defaultSelected ?? false);

  const type = group?.type ?? typeProp;
  const disabled = disabledProp || group?.disabled;
  const size = sizeProp ?? (group ? 'group' : 'm');
  const inGroup = group !== null && value !== undefined;

  let selected: boolean;
  if (inGroup) selected = group.isSelected(value);
  else if (selectedProp !== undefined) selected = selectedProp;
  else selected = internalSelected;

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    if (inGroup) {
      group.toggle(value);
      return;
    }
    const next = !selected;
    if (selectedProp === undefined) setInternalSelected(next);
    onSelectedChange?.(next);
  };

  const isRadio = inGroup && type === 'choice';
  const a11y = isRadio
    ? // The group sets tabindex (one tab stop), so the chip leaves it alone.
      { role: 'radio', 'aria-checked': selected }
    : { 'aria-pressed': selected };

  return (
    <button
      type='button'
      data-slot='chip'
      data-type={type}
      data-value={value}
      // Disabled wins over selected, as in 3.4: the selected styles key off this attribute.
      data-selected={(selected && !disabled) || undefined}
      disabled={disabled}
      className={cn(CHIP_VARIANTS({ type, size }), disabled && DISABLED_CLASSES, className)}
      onClick={handleClick}
      {...a11y}
      {...rest}
    >
      <ChipIcon icon={icon} />
      {/* eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- the chip's size variants set the 3.4 chip type, which the label inherits */}
      <span>{children}</span>
      {count !== undefined && (
        <>
          {/* The badge is visual only; this gives the name a separator: "Pending (14)". */}
          {/* eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- screen-reader-only text */}
          <span className='sr-only'> ({count})</span>
          <Badge type='digit' color='primary'>
            {count}
          </Badge>
        </>
      )}
    </button>
  );
}

/**
 * A compact chip (UX4G 3.4 Chip).
 *
 * - `type`: filter (multi select), choice (single select), input (removable value)
 * - `size`: s, m; and xs for input chips
 * - `selected` / `defaultSelected` / `onSelectedChange` for a standalone filter or choice chip;
 *   inside a `ChipGroup`, give each chip a `value` and the group owns selection
 * - `onRemove` shows the remove icon of an input chip
 */
function Chip(props: IChipProps) {
  if (props.type === 'input') return <InputChip {...props} />;
  return <SelectableChip {...props} />;
}

interface IChipGroupBaseProps
  extends Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange' | 'dir'> {
  /** `wrap` (default) wraps chips onto new lines; `scroll` keeps one row that scrolls sideways. */
  layout?: 'wrap' | 'scroll';
  /** Disables every chip in the group. */
  disabled?: boolean;
  /** Names the group for assistive technology. */
  'aria-label'?: string;
}

interface IFilterChipGroupProps extends IChipGroupBaseProps {
  /** Filter group: any number of chips selected (`role="group"`). */
  type: 'filter';
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}

interface IChoiceChipGroupProps extends IChipGroupBaseProps {
  /** Choice group: exactly one chip selected (`role="radiogroup"`, arrow keys move it). */
  type: 'choice';
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

type IChipGroupProps = IFilterChipGroupProps | IChoiceChipGroupProps;

const GROUP_LAYOUT = {
  wrap: 'flex-wrap',
  // The 4px padding (cancelled by the negative margin) keeps focus rings inside the scroller.
  scroll: '-m-1 flex-nowrap overflow-x-auto p-1 [&>*]:shrink-0',
} as const;

const NEXT_KEYS = new Set(['ArrowRight', 'ArrowDown']);
const PREV_KEYS = new Set(['ArrowLeft', 'ArrowUp']);

/**
 * A set of filter or choice chips (UX4G 3.4 Chip group). The group owns selection, so give
 * each child `Chip` a `value`. Chips inside take the 3.4 group height (32px, 36px from
 * 768px) and can show a `count`.
 *
 * - `type='filter'`: multi select, `role="group"`, `value: string[]`
 * - `type='choice'`: single select, `role="radiogroup"`; each chip is a `radio` with one tab
 *   stop, moved (and selected) with the arrow keys, Home and End
 */
function ChipGroup(props: IChipGroupProps) {
  const {
    type,
    value: valueProp,
    defaultValue,
    onValueChange,
    layout = 'wrap',
    disabled,
    className,
    onKeyDown,
    children,
    ...rest
  } = props;

  const rootRef = useRef<HTMLDivElement>(null);
  const [internal, setInternal] = useState<string | string[] | undefined>(
    defaultValue ?? (type === 'filter' ? [] : undefined),
  );
  const isControlled = valueProp !== undefined;
  const current = isControlled ? valueProp : internal;

  const setValue = useCallback(
    (next: string | string[]) => {
      if (!isControlled) setInternal(next);
      (onValueChange as ((v: string | string[]) => void) | undefined)?.(next);
    },
    [isControlled, onValueChange],
  );

  const isSelected = useCallback(
    (v: string) => (Array.isArray(current) ? current.includes(v) : current === v),
    [current],
  );

  const toggle = useCallback(
    (v: string) => {
      if (type === 'choice') {
        // Single select: picking the selected chip again keeps it selected.
        if (current !== v) setValue(v);
        return;
      }
      const list = Array.isArray(current) ? current : [];
      setValue(list.includes(v) ? list.filter(x => x !== v) : [...list, v]);
    },
    [type, current, setValue],
  );

  // Choice: a single tab stop, on the selected chip, else on the first enabled chip. Which
  // chip is first is only known from the DOM, so the tabindex is synced there after each
  // render of the group.
  useLayoutEffect(() => {
    if (type !== 'choice' || !rootRef.current) return;
    const radios = Array.from(rootRef.current.querySelectorAll<HTMLElement>('[role="radio"]'));
    const enabled = radios.filter(r => !(r as HTMLButtonElement).disabled);
    const stop = enabled.find(r => r.getAttribute('aria-checked') === 'true') ?? enabled[0];
    for (const radio of radios) radio.tabIndex = radio === stop ? 0 : -1;
  });

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || type !== 'choice' || !rootRef.current) return;
    // Leave modified keys (e.g. Alt+Arrow for history) to the browser.
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const radios = Array.from(
      rootRef.current.querySelectorAll<HTMLButtonElement>('[role="radio"]:not(:disabled)'),
    );
    const index = radios.indexOf(e.target as HTMLButtonElement);
    if (index === -1 || radios.length === 0) return;
    let nextIndex: number;
    if (NEXT_KEYS.has(e.key)) nextIndex = (index + 1) % radios.length;
    else if (PREV_KEYS.has(e.key)) nextIndex = (index - 1 + radios.length) % radios.length;
    else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = radios.length - 1;
    else return;
    e.preventDefault();
    const next = radios[nextIndex];
    next.focus();
    next.click();
  };

  const context = useMemo<IChipGroupContext>(
    () => ({ type, disabled, isSelected, toggle }),
    [type, disabled, isSelected, toggle],
  );

  return (
    <CHIP_GROUP_CONTEXT.Provider value={context}>
      <div
        ref={rootRef}
        role={type === 'choice' ? 'radiogroup' : 'group'}
        aria-disabled={disabled || undefined}
        data-slot='chip-group'
        data-type={type}
        className={cn('flex gap-6', GROUP_LAYOUT[layout], className)}
        onKeyDown={handleKeyDown}
        {...rest}
      >
        {children}
      </div>
    </CHIP_GROUP_CONTEXT.Provider>
  );
}

export { Chip, CHIP_VARIANTS, ChipGroup };
export type { IChipProps, IChipGroupProps };
