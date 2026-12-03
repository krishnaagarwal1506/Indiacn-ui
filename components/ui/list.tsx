'use client';

import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { Check } from 'lucide-react';
import {
  ComponentProps,
  createContext,
  FocusEvent,
  KeyboardEvent,
  MouseEvent,
  useCallback,
  useContext,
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
 * Default list: hover neutral-subtle (neutral-200), pressed neutral-emphasis (neutral-300).
 * Active (selected) row: primary-50 background, primary-600 text; hover primary-100,
 * pressed primary-200. Rows that only hold a toggle, or are `fixed`, keep their colour.
 * Status lists (error, success, warning): start and end text use the status 800 step,
 * icons the 600 step, hover is the 100 step, pressed 200 and active 300 (3.4 soft, subtle
 * and emphasis). Disabled rows drop their text to 25% and ignore the pointer.
 * Dark (3.4 dark tokens): hover neutral-100, pressed neutral-200, end text neutral-600,
 * status text the 600 step and a deeper l2 shadow (30% and 20% black).
 * The trailing check icon fades in (opacity 0 to 1, scale .6 to 1) on an active row.
 */
const LIST_VARIANTS = cva(
  'bg-neutral-0 m-0 flex list-none flex-col rounded-[0.5rem] py-3 pl-0 shadow-[0_4px_8px_0_rgb(0_0_0/0.08),0_1px_2px_0_rgb(0_0_0/0.04)] dark:shadow-[0_4px_8px_0_rgb(0_0_0/0.3),0_1px_2px_0_rgb(0_0_0/0.2)] [&>li]:m-0 [&>li]:p-0',
  {
    variants: {
      size: { s: '', m: '', l: '', xl: '' },
      status: { default: '', error: '', success: '', warning: '' },
    },
    defaultVariants: { size: 'm', status: 'default' },
  },
);

const LIST_ROW_VARIANTS = cva(
  'group/row text-neutral flex w-full cursor-pointer items-center justify-between gap-3 rounded-none border-0 bg-transparent text-left no-underline focus-visible:relative focus-visible:z-10 focus-visible:shadow-focus-ring focus-visible:outline-none data-[disabled]:pointer-events-none data-[disabled]:[&_[data-slot]]:bg-transparent data-[disabled]:[&_[data-slot]]:text-neutral/25 data-[disabled]:[&_svg]:text-neutral/25',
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
        className:
          'hover:bg-neutral-200 active:bg-neutral-300 dark:not-data-[active]:hover:bg-neutral-100 dark:not-data-[active]:active:bg-neutral-200 data-[active]:bg-primary-50 data-[active]:hover:bg-primary-100 data-[active]:active:bg-primary-200',
      },
      {
        status: 'default',
        interactive: false,
        className: 'data-[active]:bg-primary-50',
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
      error: 'text-error-800 dark:text-error-600 [&>svg]:text-error-600',
      success: 'text-success-800 dark:text-success-600 [&>svg]:text-success-600',
      warning: 'text-warning-800 dark:text-warning-600 [&>svg]:text-warning-600',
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
      error: 'text-error-800 dark:text-error-600 [&>svg]:text-error-600',
      success: 'text-success-800 dark:text-success-600 [&>svg]:text-success-600',
      warning: 'text-warning-800 dark:text-warning-600 [&>svg]:text-warning-600',
    },
  },
  defaultVariants: { size: 'm', status: 'default' },
});

type TListSize = NonNullable<VariantProps<typeof LIST_VARIANTS>['size']>;
type TListStatus = NonNullable<VariantProps<typeof LIST_VARIANTS>['status']>;

interface IListSelection {
  type: 'single' | 'multiple';
  /** Values of the selected rows. */
  selected: string[];
  /** Value of the row that holds the tab stop. */
  focusValue: string | undefined;
  setFocusValue: (value: string) => void;
  toggle: (value: string) => void;
}

interface IListContext {
  size: TListSize;
  status: TListStatus;
  selection?: IListSelection;
}

const LIST_CONTEXT = createContext<IListContext>({ size: 'm', status: 'default' });

interface IListBaseProps
  extends Omit<ComponentProps<'ul'>, 'defaultValue'>,
    VariantProps<typeof LIST_VARIANTS> {}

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
 * UX4G 3.4 list: a card of rows. Compose `ListItem`, `ListItemRow`, `ListItemStart`
 * and `ListItemEnd`. `size` and `status` apply to every row inside.
 *
 * With `type` (`single` or `multiple`) the list is a listbox: rows with a `value` are
 * options, the list owns the selection (`value`/`defaultValue`/`onValueChange`) and the
 * arrow keys move between rows.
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
  ...props
}: TListProps) {
  const [uncontrolled, setUncontrolled] = useState<string[]>(() => toArray(defaultValue));
  const [focusValue, setFocusValue] = useState<string>();
  const selected = value === undefined ? uncontrolled : toArray(value);

  const toggle = useCallback(
    (item: string) => {
      let next: string[];
      if (type === 'multiple') {
        next = selected.includes(item) ? selected.filter(v => v !== item) : [...selected, item];
        (onValueChange as ((v: string[]) => void) | undefined)?.(next);
      } else {
        next = [item];
        (onValueChange as ((v: string) => void) | undefined)?.(item);
      }
      if (value === undefined) setUncontrolled(next);
    },
    [type, selected, value, onValueChange],
  );

  const selection: IListSelection | undefined = type
    ? { type, selected, focusValue: focusValue ?? selected[0], setFocusValue, toggle }
    : undefined;
  const context: IListContext = { size: size ?? 'm', status: status ?? 'default', selection };

  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    onKeyDown?.(event);
    if (type && !event.defaultPrevented) handleOptionKeyDown(event);
  };

  return (
    <LIST_CONTEXT.Provider value={context}>
      <ul
        role={type ? 'listbox' : 'list'}
        aria-multiselectable={type === 'multiple' ? true : undefined}
        data-slot='list'
        className={cn(LIST_VARIANTS({ size, status }), className)}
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
  /** Render the child element (a link, a `label` or a `div`) instead of a `button`. */
  asChild?: boolean;
  /** Selected row: tinted background and brand-coloured text. */
  active?: boolean;
  /** Dims the row and ignores the pointer. */
  disabled?: boolean;
  /**
   * `false` for a row that is only content, or whose control is inside it (for
   * example a switch): no pointer cursor and no hover or pressed colour.
   */
  interactive?: boolean;
  /**
   * In a `List` with `type`, makes the row an option with this value. Its selected
   * state comes from the list and replaces `active`.
   */
  value?: string;
}

/**
 * The row content of a `ListItem`. A `button` by default. With `asChild` it styles a
 * link, or a `label` that wraps a checkbox, radio or switch so the whole row toggles it.
 */
function ListItemRow({
  className,
  asChild,
  active,
  disabled,
  interactive = true,
  value,
  onClick,
  onFocus,
  ...props
}: IListItemRowProps) {
  const { size, status, selection } = useContext(LIST_CONTEXT);
  const Comp = asChild ? Slot : 'button';
  const option = selection && value !== undefined;
  const isActive = option ? selection.selected.includes(value) : active;

  const optionProps = option
    ? {
        role: 'option',
        'aria-selected': isActive,
        tabIndex: selection.focusValue === undefined || selection.focusValue === value ? 0 : -1,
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
      disabled={!asChild ? disabled : undefined}
      {...(!asChild && { type: 'button' as const })}
      {...optionProps}
      className={cn(LIST_ROW_VARIANTS({ size, status, interactive }), className)}
      {...props}
    />
  );
}

/** Leading slot of a row: icon, checkbox, radio, text. */
function ListItemStart({ className, ...props }: ComponentProps<'div'>) {
  const { size, status } = useContext(LIST_CONTEXT);

  return (
    <div
      data-slot='list-item-start'
      className={cn(LIST_START_VARIANTS({ size, status }), className)}
      {...props}
    />
  );
}

/** Trailing slot of a row: supporting value, chevron, check mark, switch. */
function ListItemEnd({ className, ...props }: ComponentProps<'div'>) {
  const { size, status } = useContext(LIST_CONTEXT);

  return (
    <div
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
        'size-5 scale-[0.6] opacity-0 transition-all duration-[180ms] ease-in-out group-data-[active]/row:scale-100 group-data-[active]/row:opacity-100',
        className,
      )}
      {...props}
    />
  );
}

/**
 * Checkbox or radio mark for option rows in a `List` with `type`. Presentational: the
 * row is the option, the mark follows its selected state.
 */
function ListItemIndicator({
  className,
  type = 'checkbox',
  ...props
}: ComponentProps<'div'> & { type?: 'checkbox' | 'radio' }) {
  return (
    <div
      aria-hidden
      data-slot='list-item-indicator'
      className={cn(
        'flex shrink-0 items-center justify-center border-neutral-500 transition-[background-color,border-color] duration-150 ease-in-out group-data-[disabled]/row:opacity-[0.38]',
        type === 'checkbox'
          ? 'text-primary-foreground group-data-[active]/row:bg-primary size-[18px] rounded-xs border group-data-[active]/row:border-transparent'
          : 'group-data-[active]/row:border-primary size-5 rounded-full border-2',
        className,
      )}
      {...props}
    >
      {type === 'checkbox' ? (
        <Check className='hidden size-3.5 group-data-[active]/row:block' strokeWidth={3} />
      ) : (
        <div className='bg-primary hidden size-2.5 rounded-full group-data-[active]/row:block' />
      )}
    </div>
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
