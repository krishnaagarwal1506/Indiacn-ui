'use client';

import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { Check } from 'lucide-react';
import {
  ComponentProps,
  createContext,
  ElementType,
  FocusEvent,
  KeyboardEvent,
  MouseEvent,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 list (ux4g-list). Container: radius-md (8px), l2 shadow, neutral-elevated
 * background and 12px vertical padding. UX4G stories put the size class (s, m, l, xl)
 * on the list; with no size the CSS sets no row padding, so m is the default here.
 *
 * Row padding / min height / start type / end type:
 *   s   12px 20px / 32px / 14/20 regular / 11/14 medium
 *   m   16px      / 40px / 14/20 regular / 11/14 medium
 *   l   24px      / 56px / 16/24 regular / 12/16 medium
 *   xl  24px      / 72px / 16/24 regular / 12/16 medium
 * Rows are square (no radius in 3.4) with a 12px gap between the start and end slots. Start text is
 * neutral-primary, end text neutral-tertiary (neutral-500).
 *
 * Default list: hover neutral-subtle, pressed neutral-emphasis (neutral-300; 700 in dark).
 * Active (selected) row: primary-50 background, primary-600 text; hover primary-100,
 * pressed primary-200. Static rows (3.4 `span.ux4g-list-item-row` and
 * `-row-fixed`) and switch rows (`.ux4g-toggles`) have no hover or pressed colour;
 * a switch row that is on is tinted primary-50 (`.ux4g-toggles.active`).
 * Status lists (error, success, warning): start and end text use text-status
 * (`text-{s}-text`), icons icon-status (`text-{s}-icon`), hover is the 100 step, pressed
 * 200 and active 300 (3.4 soft, subtle and emphasis). Disabled rows drop their text to
 * 25% and ignore the pointer. Dark mode comes from the semantic tokens; end text is
 * neutral-600 in dark (3.4 text-neutral-tertiary).
 * The trailing check icon fades in (opacity 0 to 1, scale .6 to 1) on an active row.
 */
const LIST_CLASSES =
  'bg-neutral-0 m-0 flex list-none flex-col rounded-[0.5rem] py-3 pl-0 shadow-l2 [&>li]:m-0 [&>li]:p-0';

const LIST_ROW_VARIANTS = cva(
  'group/row text-neutral flex w-full cursor-pointer items-center justify-between gap-3 rounded-none border-0 bg-transparent text-start no-underline focus-visible:relative focus-visible:z-10 focus-visible:shadow-focus-ring focus-visible:outline-hidden data-[disabled]:pointer-events-none data-[disabled]:[&_[data-slot]]:bg-transparent data-[disabled]:[&_[data-slot]]:text-neutral/25 data-[disabled]:[&_svg]:text-neutral/25',
  {
    variants: {
      size: {
        s: 'min-h-8 px-5 py-3',
        m: 'min-h-10 p-4',
        l: 'min-h-14 p-6',
        xl: 'min-h-[4.5rem] p-6',
      },
      status: {
        default: '',
        error: '',
        success: '',
        warning: '',
      },
      interactive: {
        true: '',
        false: 'cursor-default',
      },
    },
    compoundVariants: [
      {
        status: 'default',
        interactive: true,
        // No semantic token for neutral-emphasis yet: 300 light, 700 (the dark 200) in dark.
        className:
          'hover:bg-neutral-subtle active:bg-neutral-300 dark:not-data-[active]:active:bg-neutral-200 data-[active]:bg-primary-50 data-[active]:hover:bg-primary-100 data-[active]:active:bg-primary-200',
      },
      {
        status: 'default',
        interactive: false,
        className: 'data-[active]:bg-primary-50',
      },
      {
        // 3.4 `.ux4g-toggles.active`: a row whose switch is on is tinted, and keeps
        // the tint on hover and press.
        status: 'default',
        className:
          'has-[[role=switch][aria-checked=true]]:bg-primary-50 has-[[role=switch][aria-checked=true]]:hover:bg-primary-50 has-[[role=switch][aria-checked=true]]:active:bg-primary-50',
      },
      {
        status: 'error',
        interactive: true,
        className:
          'hover:bg-error-100 active:bg-error-200 data-[active]:bg-error-300 data-[active]:hover:bg-error-300 data-[active]:active:bg-error-300',
      },
      {
        status: 'error',
        interactive: false,
        className: 'data-[active]:bg-error-300',
      },
      {
        status: 'success',
        interactive: true,
        className:
          'hover:bg-success-100 active:bg-success-200 data-[active]:bg-success-300 data-[active]:hover:bg-success-300 data-[active]:active:bg-success-300',
      },
      {
        status: 'success',
        interactive: false,
        className: 'data-[active]:bg-success-300',
      },
      {
        status: 'warning',
        interactive: true,
        className:
          'hover:bg-warning-100 active:bg-warning-200 data-[active]:bg-warning-300 data-[active]:hover:bg-warning-300 data-[active]:active:bg-warning-300',
      },
      {
        status: 'warning',
        interactive: false,
        className: 'data-[active]:bg-warning-300',
      },
    ],
    defaultVariants: { size: 'm', status: 'default', interactive: true },
  },
);

const LIST_START_VARIANTS = cva('flex items-center gap-3', {
  variants: {
    size: {
      s: 'text-sm leading-5',
      m: 'text-sm leading-5',
      l: 'text-base leading-6',
      xl: 'text-base leading-6',
    },
    status: {
      default: 'text-neutral group-data-[active]/row:text-primary-600',
      error: 'text-error-text [&_svg:not([data-slot=list-item-indicator-mark])]:text-error-icon',
      success:
        'text-success-text [&_svg:not([data-slot=list-item-indicator-mark])]:text-success-icon',
      warning:
        'text-warning-text [&_svg:not([data-slot=list-item-indicator-mark])]:text-warning-icon',
    },
  },
  defaultVariants: { size: 'm', status: 'default' },
});

const LIST_END_VARIANTS = cva('flex items-center gap-3 font-medium', {
  variants: {
    size: {
      s: 'text-[0.6875rem] leading-[0.875rem]',
      m: 'text-[0.6875rem] leading-[0.875rem]',
      l: 'text-xs leading-4',
      xl: 'text-xs leading-4',
    },
    status: {
      default:
        'text-neutral-500 dark:not-group-data-[active]/row:text-neutral-600 group-data-[active]/row:text-primary-600',
      error: 'text-error-text [&_svg:not([data-slot=list-item-indicator-mark])]:text-error-icon',
      success:
        'text-success-text [&_svg:not([data-slot=list-item-indicator-mark])]:text-success-icon',
      warning:
        'text-warning-text [&_svg:not([data-slot=list-item-indicator-mark])]:text-warning-icon',
    },
  },
  defaultVariants: { size: 'm', status: 'default' },
});

type TListSize = 's' | 'm' | 'l' | 'xl';
type TListStatus = 'default' | 'error' | 'success' | 'warning';

interface IListSelection {
  type: 'single' | 'multiple';
  /** Values of the selected rows. */
  selected: string[];
  /** Value of the option that holds the tab stop. */
  tabStop: string | undefined;
  setFocusValue: (value: string) => void;
  toggle: (value: string) => void;
}

interface IListContext {
  size: TListSize;
  status: TListStatus;
  selection?: IListSelection;
}

const LIST_CONTEXT = createContext<IListContext>({ size: 'm', status: 'default' });

interface IListBaseProps extends Omit<ComponentProps<'ul'>, 'defaultValue'> {
  /** Row padding, minimum height and type size. */
  size?: TListSize;
  /** Status colours for every row. */
  status?: TListStatus;
}

interface IListPlainProps extends IListBaseProps {
  type?: undefined;
  value?: never;
  defaultValue?: never;
  onValueChange?: never;
}

interface IListSingleProps extends IListBaseProps {
  /** Rows with a `value` become options; one can be selected. */
  type: 'single';
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

interface IListMultipleProps extends IListBaseProps {
  /** Rows with a `value` become options; any number can be selected. */
  type: 'multiple';
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}

type TListProps = IListPlainProps | IListSingleProps | IListMultipleProps;

const OPTION_SELECTOR = '[role="option"]:not([aria-disabled="true"]):not(:disabled)';

/** Arrow, Home and End keys move focus between the option rows of a selection list. */
function handleOptionKeyDown(event: KeyboardEvent<HTMLUListElement>) {
  const options = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(OPTION_SELECTOR));
  const index = options.indexOf(document.activeElement as HTMLElement);
  if (index === -1) return;

  const next: Record<string, number> = {
    ArrowDown: Math.min(index + 1, options.length - 1),
    ArrowUp: Math.max(index - 1, 0),
    Home: 0,
    End: options.length - 1,
  };
  if (!(event.key in next)) return;

  event.preventDefault();
  options[next[event.key]]?.focus();
}

/**
 * The option that should hold the list's single tab stop: the last focused option,
 * else the first selected one, else the first option, skipping any that are disabled
 * or not rendered, so the list can always be reached with Tab.
 */
function pickTabStop(
  list: HTMLUListElement,
  candidates: (string | undefined)[],
): string | undefined {
  const enabled = Array.from(list.querySelectorAll<HTMLElement>(OPTION_SELECTOR))
    .map(option => option.dataset.value)
    .filter((value): value is string => value !== undefined);

  return candidates.find(value => value !== undefined && enabled.includes(value)) ?? enabled[0];
}

/**
 * UX4G 3.4 list: a card of rows. Compose `ListItem`, `ListItemRow`, `ListItemStart`
 * and `ListItemEnd`. `size` and `status` apply to every row inside.
 *
 * With `type` (`single` or `multiple`) the list is a listbox: rows with a `value` are
 * options, the list owns the selection (`value`/`defaultValue`/`onValueChange`) and the
 * arrow keys move between rows. In a `single` list, clicking the selected row keeps it
 * selected (as a radio group does) and does not call `onValueChange`.
 */
function List({
  className,
  size,
  status,
  type,
  value,
  defaultValue,
  onValueChange,
  onKeyDown,
  ref,
  ...props
}: TListProps) {
  const [uncontrolled, setUncontrolled] = useState<string[]>(() => toArray(defaultValue));
  const [focusValue, setFocusValue] = useState<string>();
  const [tabStop, setTabStop] = useState<string>();
  const listRef = useRef<HTMLUListElement>(null);
  const selected = useMemo(
    () => (value === undefined ? uncontrolled : toArray(value)),
    [value, uncontrolled],
  );

  // Kept in a ref so `toggle` (and so the context) stays stable across renders.
  const latest = useRef({ type, selected, value, onValueChange });
  useLayoutEffect(() => {
    latest.current = { type, selected, value, onValueChange };
  });

  const toggle = useCallback((item: string) => {
    const {
      type: kind,
      selected: current,
      value: controlled,
      onValueChange: notify,
    } = latest.current;
    let next: string[];
    if (kind === 'multiple') {
      next = current.includes(item) ? current.filter(v => v !== item) : [...current, item];
      (notify as ((v: string[]) => void) | undefined)?.(next);
    } else {
      if (current.length === 1 && current[0] === item) return;
      next = [item];
      (notify as ((v: string) => void) | undefined)?.(item);
    }
    if (controlled === undefined) setUncontrolled(next);
  }, []);

  // Rows can be added, removed, disabled or filtered out through `children`, so the
  // tab stop is checked against the rendered options whenever they may have changed.
  const { children } = props;
  useLayoutEffect(() => {
    if (!type || !listRef.current) return;
    const next = pickTabStop(listRef.current, [focusValue, ...selected]);
    if (next !== tabStop) setTabStop(next);
  }, [type, focusValue, selected, tabStop, children]);

  const selection = useMemo<IListSelection | undefined>(
    () => (type ? { type, selected, tabStop, setFocusValue, toggle } : undefined),
    [type, selected, tabStop, toggle],
  );
  const context = useMemo<IListContext>(
    () => ({ size: size ?? 'm', status: status ?? 'default', selection }),
    [size, status, selection],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    onKeyDown?.(event);
    if (type && !event.defaultPrevented) handleOptionKeyDown(event);
  };

  const setRefs = (node: HTMLUListElement | null) => {
    listRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

  return (
    <LIST_CONTEXT.Provider value={context}>
      <ul
        ref={setRefs}
        role={type ? 'listbox' : 'list'}
        aria-multiselectable={type === 'multiple' ? true : undefined}
        data-slot='list'
        className={cn(LIST_CLASSES, className)}
        onKeyDown={handleKeyDown}
        {...props}
      />
    </LIST_CONTEXT.Provider>
  );
}

/** Normalises a single or multiple selection value to an array. */
function toArray(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

/** Wrapper for one row (`li`). */
function ListItem({ className, ...props }: ComponentProps<'li'>) {
  const { selection } = useContext(LIST_CONTEXT);

  return (
    <li
      role={selection ? 'none' : undefined}
      data-slot='list-item'
      className={cn('flex items-center', className)}
      {...props}
    />
  );
}

interface IListItemRowProps extends ComponentProps<'button'> {
  /** Render the child element (a link or a `label`) instead of the row element. */
  asChild?: boolean;
  /**
   * The current row in navigation (the page or section you are on): tinted background
   * and brand-coloured text, plus `aria-current`. For a choice the user makes, use a
   * `List` with `type` and give rows a `value` instead.
   */
  active?: boolean;
  /** Dims the row and ignores the pointer. */
  disabled?: boolean;
  /**
   * Whether the row is itself a control. By default a row is a `button` only when it
   * has an `onClick`, uses `asChild` or is an option (`value` in a list with `type`);
   * otherwise it is a static `div` (3.4's `span.ux4g-list-item-row`) with no tab stop,
   * pointer cursor or hover colour. Set `false` for a row whose control is inside it
   * (for example a switch), or `true` to force a `button`. Options are always buttons.
   */
  interactive?: boolean;
  /**
   * In a `List` with `type`, makes the row an option with this value. Its selected
   * state comes from the list and replaces `active`.
   */
  value?: string;
}

/**
 * The row content of a `ListItem`. A `button` when it does something (see
 * `interactive`), else a static `div`. With `asChild` it styles a link, or a `label`
 * that wraps a checkbox, radio or switch so the whole row toggles it.
 */
function ListItemRow({
  className,
  asChild,
  active,
  disabled,
  interactive,
  value,
  onClick,
  onFocus,
  ...props
}: IListItemRowProps) {
  const { size, status, selection } = useContext(LIST_CONTEXT);
  const option = selection !== undefined && value !== undefined;
  const isInteractive = option || (interactive ?? (asChild || onClick !== undefined));
  const isButton = !asChild && isInteractive;
  const Comp: ElementType = asChild ? Slot : isButton ? 'button' : 'div';
  const isActive = option ? selection.selected.includes(value) : active;
  const missingValue = selection !== undefined && value === undefined;

  useEffect(() => {
    if (missingValue && process.env.NODE_ENV !== 'production') {
      console.warn(
        'ListItemRow: a row in a List with `type` needs a `value`. Without one it is not an option, which breaks the listbox (a listbox may only contain options).',
      );
    }
  }, [missingValue]);

  const optionProps = option
    ? {
        role: 'option',
        'aria-selected': isActive,
        'data-value': value,
        tabIndex: selection.tabStop === value ? 0 : -1,
        onClick: (event: MouseEvent<HTMLButtonElement>) => {
          onClick?.(event);
          if (!event.defaultPrevented) selection.toggle(value);
        },
        onFocus: (event: FocusEvent<HTMLButtonElement>) => {
          onFocus?.(event);
          selection.setFocusValue(value);
        },
      }
    : {
        'aria-current': isActive ? ('true' as const) : undefined,
        tabIndex: asChild && disabled ? -1 : undefined,
        onClick,
        onFocus,
      };

  return (
    <Comp
      data-slot='list-item-row'
      data-active={isActive ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      aria-disabled={(asChild || option) && disabled ? true : undefined}
      disabled={isButton ? disabled : undefined}
      {...(isButton && { type: 'button' as const })}
      {...optionProps}
      className={cn(LIST_ROW_VARIANTS({ size, status, interactive: isInteractive }), className)}
      {...props}
    />
  );
}

/** Leading slot of a row: icon, checkbox, radio, text. A `span`, so it is valid inside a button. */
function ListItemStart({ className, ...props }: ComponentProps<'span'>) {
  const { size, status } = useContext(LIST_CONTEXT);

  return (
    // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- the list's size sets the 3.4 start type; a span is valid inside the row's button
    <span
      data-slot='list-item-start'
      className={cn(LIST_START_VARIANTS({ size, status }), className)}
      {...props}
    />
  );
}

/** Trailing slot of a row: supporting value, chevron, check mark, switch. A `span`. */
function ListItemEnd({ className, ...props }: ComponentProps<'span'>) {
  const { size, status } = useContext(LIST_CONTEXT);

  return (
    // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- the list's size sets the 3.4 end type; a span is valid inside the row's button
    <span
      data-slot='list-item-end'
      className={cn(LIST_END_VARIANTS({ size, status }), className)}
      {...props}
    />
  );
}

/** 20px check mark for select rows (3.4 check icon at fs-20). Fades in when the row is active. */
function ListItemCheck({ className, ...props }: ComponentProps<typeof Check>) {
  return (
    <Check
      aria-hidden
      className={cn(
        'size-5 scale-[0.6] opacity-0 transition-[opacity,scale] duration-[180ms] ease-in-out group-data-[active]/row:scale-100 group-data-[active]/row:opacity-100 motion-reduce:transition-none',
        className,
      )}
      {...props}
    />
  );
}

/**
 * Checkbox or radio mark for option rows in a `List` with `type`. Presentational: the
 * row is the option, the mark follows its selected state. A `span`, so it is valid
 * inside the row's button.
 */
// TODO(ux4g-checkbox): 3.4 draws these with ux4g-checkbox-m / ux4g-radio-m. The 18px box
// and the 0.38 disabled opacity are placeholders until the Checkbox and Radio PRs land.
function ListItemIndicator({
  className,
  type = 'checkbox',
  ...props
}: ComponentProps<'span'> & { type?: 'checkbox' | 'radio' }) {
  return (
    // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- mark box, no text
    <span
      aria-hidden
      data-slot='list-item-indicator'
      className={cn(
        'flex shrink-0 items-center justify-center border-neutral-500 transition-[background-color,border-color] duration-150 ease-in-out group-data-[disabled]/row:opacity-[0.38] motion-reduce:transition-none',
        type === 'checkbox'
          ? 'text-primary-foreground group-data-[active]/row:bg-primary size-[18px] rounded-xs border group-data-[active]/row:border-transparent'
          : 'group-data-[active]/row:border-primary size-5 rounded-full border-2',
        className,
      )}
      {...props}
    >
      {type === 'checkbox' ? (
        <Check
          data-slot='list-item-indicator-mark'
          className='hidden size-3.5 group-data-[active]/row:block'
          strokeWidth={3}
        />
      ) : (
        // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- radio dot, no text
        <span
          data-slot='list-item-indicator-mark'
          className='bg-primary hidden size-2.5 rounded-full group-data-[active]/row:block'
        />
      )}
    </span>
  );
}

export {
  List,
  ListItem,
  ListItemCheck,
  ListItemEnd,
  ListItemIndicator,
  ListItemRow,
  ListItemStart,
};
