'use client';

import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { cva } from 'class-variance-authority';
import {
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  EllipsisVertical,
  Info,
  Minus,
  TriangleAlert,
} from 'lucide-react';
import {
  ComponentProps,
  createContext,
  KeyboardEvent,
  MouseEvent,
  ReactNode,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import {
  List,
  ListItem,
  ListItemCheck,
  ListItemEnd,
  ListItemIndicator,
  ListItemRow,
  ListItemStart,
} from '@/components/ui/list';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 dropdown (ux4g-dropdown). One component with three triggers:
 * - select: a form control (border, 8px radius, 12px side padding) that opens a listbox
 *   with single or multiple choice. Multiple shows the choices as removable chips.
 * - button: a text button with a caret that opens an action menu (200px wide).
 * - overflow: an icon-only button that opens an action menu (250px wide).
 *
 * Sizes s, m, l. Select control heights 32, 40 and 48px with 14, 14 and 16px text; the caret
 * is 16, 18 and 20px. At 768px wide and below, 3.4 steps the m select up to 48px with 16/24 text
 * and a 16px caret. Button and overflow triggers are the Button at the same size.
 * Menu: 8px radius, 4px vertical padding, l2 shadow, 6px below the trigger, no border.
 * Action rows are the 3.4 list rows (s/m/l padding), 4px radius, hover neutral-200.
 * Single-choice option rows are the 3.4 list rows at the dropdown size; a selected row is
 * primary-50 with primary-600 text and a trailing 20px check. Multiple-choice rows are 4px 12px
 * with a checkbox, 14/18 text and 4px between rows; selected rows are primary-50 with
 * primary-600 text. The control text is neutral-700. Default, error, success and warning set
 * the border (and hover and focus border) to neutral-200/300/primary-600 or the status 600 step;
 * the help text uses the status 800 step (600 in dark). Placeholder and default help text are neutral-500 (600 in dark).
 * Disabled is neutral-200 (25% neutral in dark) with 25% neutral text.
 * Help text is 12/16 at every size (the 3.4 stories nest it inside the dropdown, so the
 * 14/20 rule for l, a sibling selector, never applies) and hidden while the menu is open.
 * Its icon takes the status icon colour (600), the text the status text colour (800).
 *
 * Left out on purpose: 3.4's button and overflow stories end every action row with a
 * chevron_right. A trailing chevron reads as "opens a submenu", so only DropdownSubTrigger
 * draws one.
 */

type TDropdownSize = 's' | 'm' | 'l';
type TDropdownStatus = 'default' | 'error' | 'success' | 'warning';

const MENU_ANIMATION =
  'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95';

/**
 * Classes of the menu panel. Shared by the action menus and the select listbox.
 * `outline-hidden` keeps a boundary in forced-colors mode, where the shadow disappears.
 */
const DROPDOWN_MENU_CLASSES = cn(
  'bg-neutral-0 text-neutral shadow-l2 z-50 overflow-x-hidden overflow-y-auto rounded-[0.5rem] py-1 outline-hidden',
  MENU_ANIMATION,
);

/**
 * Keyboard focus of a menu row. The panel clips anything outside its rows, so the 2px
 * primary ring is drawn inside the row; `outline-hidden` keeps it in forced-colors mode.
 */
const ROW_FOCUS =
  'focus-visible:shadow-[inset_0_0_0_2px_var(--primary)] focus-visible:outline-hidden';

const MENU_WIDTHS = {
  button: 'w-[200px]',
  overflow: 'w-[250px]',
} as const;

/* ── Context for the action menus ─────────────────────────────────────────── */

interface IDropdownContext {
  trigger: 'button' | 'overflow';
  size: TDropdownSize;
}

const DROPDOWN_CONTEXT = createContext<IDropdownContext>({ trigger: 'button', size: 'm' });

/* ── Root ─────────────────────────────────────────────────────────────────── */

interface IDropdownMenuProps extends ComponentProps<typeof DropdownMenuPrimitive.Root> {
  /** `button` (default) opens from a text button, `overflow` from an icon-only button. */
  trigger?: 'button' | 'overflow';
  size?: TDropdownSize;
}

interface IDropdownOptionData {
  value: string;
  label: string;
  /** Leading icon of the row and of the single selected value. */
  icon?: ReactNode;
  disabled?: boolean;
}

interface IDropdownSelectBaseProps {
  trigger: 'select';
  options: IDropdownOptionData[];
  size?: TDropdownSize;
  /** Border and help text colour. */
  status?: TDropdownStatus;
  disabled?: boolean;
  /** Text shown while nothing is selected. */
  placeholder?: string;
  /** Leading icon of the control (hidden once a multiple selection shows chips). */
  icon?: ReactNode;
  /** Supporting text under the control, in the colour of `status`. */
  helpText?: ReactNode;
  /** Submits the selection with a form: one value per selected option. */
  name?: string;
  /** The id of the form the value belongs to, if it isn't inside it. */
  form?: string;
  /** Requires a choice before the form submits. Also sets `aria-required`. */
  required?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Id of the combobox, for a `<Label htmlFor>`. */
  id?: string;
  className?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
}

interface IDropdownSelectSingleProps extends IDropdownSelectBaseProps {
  /** One choice. Selecting an option closes the menu. */
  type?: 'single';
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

interface IDropdownSelectMultipleProps extends IDropdownSelectBaseProps {
  /** Any number of choices, shown as removable chips. The menu stays open. */
  type: 'multiple';
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}

type TDropdownSelectProps = IDropdownSelectSingleProps | IDropdownSelectMultipleProps;
type TDropdownProps = IDropdownMenuProps | TDropdownSelectProps;

/**
 * UX4G 3.4 dropdown.
 *
 * - `trigger='button'` (default) and `'overflow'`: an action menu. Compose `DropdownTrigger`
 *   and `DropdownContent` with `DropdownItem` and friends (`open`/`defaultOpen`/`onOpenChange`).
 * - `trigger='select'`: a select control. Pass `options`, `type` (`single` or `multiple`),
 *   `value`/`defaultValue`/`onValueChange`, `size`, `status`, `helpText`.
 */
function Dropdown(props: TDropdownProps) {
  if (props.trigger === 'select') return <DropdownSelect {...props} />;
  return <DropdownActionMenu {...props} />;
}

/** Root of the `button` and `overflow` action menus. */
function DropdownActionMenu({ trigger = 'button', size = 'm', ...props }: IDropdownMenuProps) {
  const context = useMemo(() => ({ trigger, size }), [trigger, size]);

  return (
    <DROPDOWN_CONTEXT.Provider value={context}>
      <DropdownMenuPrimitive.Root {...props} />
    </DROPDOWN_CONTEXT.Provider>
  );
}

/* ── Action menu (trigger button / overflow) ──────────────────────────────── */

/** 3.4's `arrow_drop_down`: the filled caret of the button trigger (the select uses `expand_more`). */
function CaretDown(props: ComponentProps<'svg'>) {
  return (
    <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden {...props}>
      <path d='M7 10l5 5 5-5z' />
    </svg>
  );
}

const TRIGGER_ICON_SIZES = {
  s: '[&>svg]:size-4',
  m: '[&>svg]:size-[1.125rem]',
  l: '[&>svg]:size-5',
} as const;

/** UX4G overflow icons: 20, 24 and 32px inside the 32, 40 and 48px control. */
const OVERFLOW_ICON_SIZES = {
  s: '[&>svg]:size-5',
  m: '[&>svg]:size-6',
  l: '[&>svg]:size-8',
} as const;

interface IDropdownTriggerProps extends ComponentProps<typeof DropdownMenuPrimitive.Trigger> {
  /** Button style of the `button` trigger. Defaults to `text`. */
  variant?: 'filled' | 'outline' | 'tonal' | 'text';
  /** Icon before the label of the `button` trigger. */
  icon?: ReactNode;
}

/**
 * Opens an action menu. With `trigger='button'` it renders a text Button and a caret;
 * with `trigger='overflow'` an icon-only Button (label it with `aria-label`, default
 * "More options"). Use `asChild` to render your own element instead.
 */
function DropdownTrigger({
  asChild,
  variant = 'text',
  icon,
  className,
  children,
  ...props
}: IDropdownTriggerProps) {
  const { trigger, size } = useContext(DROPDOWN_CONTEXT);

  if (asChild) {
    return (
      <DropdownMenuPrimitive.Trigger asChild className={className} {...props}>
        {children}
      </DropdownMenuPrimitive.Trigger>
    );
  }

  if (trigger === 'overflow') {
    return (
      <DropdownMenuPrimitive.Trigger asChild {...props}>
        <Button
          iconButton
          variant={variant}
          size={size}
          aria-label={props['aria-label'] ?? 'More options'}
          className={cn(OVERFLOW_ICON_SIZES[size], className)}
        >
          <EllipsisVertical aria-hidden />
        </Button>
      </DropdownMenuPrimitive.Trigger>
    );
  }

  return (
    <DropdownMenuPrimitive.Trigger asChild {...props}>
      <Button
        variant={variant}
        size={size}
        prefixIcon={icon}
        suffixIcon={
          <CaretDown className='transition-transform duration-150 ease-in-out group-data-[state=open]/dropdown-trigger:rotate-180 motion-reduce:transition-none' />
        }
        className={cn('group/dropdown-trigger', TRIGGER_ICON_SIZES[size], className)}
      >
        {children}
      </Button>
    </DropdownMenuPrimitive.Trigger>
  );
}

/** Dropdown menu item group. */
function DropdownGroup(props: ComponentProps<typeof DropdownMenuPrimitive.Group>) {
  return <DropdownMenuPrimitive.Group {...props} />;
}

/** Dropdown menu portal container. */
function DropdownPortal(props: ComponentProps<typeof DropdownMenuPrimitive.Portal>) {
  return <DropdownMenuPrimitive.Portal {...props} />;
}

/** Dropdown submenu root. */
function DropdownSub(props: ComponentProps<typeof DropdownMenuPrimitive.Sub>) {
  return <DropdownMenuPrimitive.Sub {...props} />;
}

/** Dropdown radio item group. */
function DropdownRadioGroup(props: ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>) {
  return <DropdownMenuPrimitive.RadioGroup {...props} />;
}

/** 3.4 list row padding and text per size. */
const ROW_SIZES = {
  s: 'min-h-8 px-5 py-3 text-sm leading-5',
  m: 'min-h-10 p-4 text-sm leading-5',
  l: 'min-h-14 p-6 text-base leading-6',
} as const;

const ROW_BASE = cn(
  'group/row relative flex w-full cursor-pointer items-center gap-3 rounded-[0.25rem] text-neutral select-none data-[disabled]:pointer-events-none data-[disabled]:text-neutral/25 data-[highlighted]:bg-neutral-subtle active:bg-neutral-300 dark:active:bg-neutral-200',
  ROW_FOCUS,
);

/** A checked radio or checkbox row: primary-50 with primary-600 text, as the 3.4 selected rows. */
const ROW_CHECKED =
  'data-[state=checked]:bg-primary-50 data-[state=checked]:text-primary-600 data-[state=checked]:data-[highlighted]:bg-primary-50';

/** Dropdown submenu trigger item. */
function DropdownSubTrigger({
  className,
  inset,
  children,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.SubTrigger> & { inset?: boolean }) {
  const { size } = useContext(DROPDOWN_CONTEXT);

  return (
    <DropdownMenuPrimitive.SubTrigger
      className={cn(
        ROW_BASE,
        ROW_SIZES[size],
        'data-[state=open]:bg-neutral-subtle',
        inset && 'pl-8',
        className,
      )}
      {...props}
    >
      {children}
      <ChevronRight aria-hidden className='ml-auto size-4 text-neutral-500' />
    </DropdownMenuPrimitive.SubTrigger>
  );
}

/** Dropdown submenu content panel. */
function DropdownSubContent({
  className,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.SubContent>) {
  return (
    <DropdownMenuPrimitive.SubContent
      className={cn(DROPDOWN_MENU_CLASSES, 'min-w-40', className)}
      {...props}
    />
  );
}

/** Dropdown menu content container. 200px wide for `button`, 250px for `overflow`. */
function DropdownContent({
  className,
  sideOffset = 6,
  align = 'start',
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  const { trigger } = useContext(DROPDOWN_CONTEXT);

  return (
    <DropdownPortal>
      <DropdownMenuPrimitive.Content
        sideOffset={sideOffset}
        align={align}
        className={cn(
          DROPDOWN_MENU_CLASSES,
          MENU_WIDTHS[trigger],
          'max-h-(--radix-dropdown-menu-content-available-height)',
          className,
        )}
        {...props}
      />
    </DropdownPortal>
  );
}

/** Single selectable dropdown menu item. */
function DropdownItem({
  className,
  inset,
  children,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Item> & { inset?: boolean }) {
  const { size } = useContext(DROPDOWN_CONTEXT);

  return (
    <DropdownMenuPrimitive.Item
      className={cn(ROW_BASE, ROW_SIZES[size], inset && 'pl-8', className)}
      {...props}
    >
      {children}
    </DropdownMenuPrimitive.Item>
  );
}

/**
 * Dropdown menu item with a checkbox, for multiple choice. `checked='indeterminate'`
 * shows a dash and is announced as mixed.
 */
function DropdownCheckboxItem({
  className,
  children,
  checked,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem>) {
  const { size } = useContext(DROPDOWN_CONTEXT);
  const indeterminate = checked === 'indeterminate';

  return (
    <DropdownMenuPrimitive.CheckboxItem
      className={cn(ROW_BASE, ROW_SIZES[size], ROW_CHECKED, className)}
      checked={checked}
      data-active={checked === true ? '' : undefined}
      {...props}
    >
      {indeterminate ? (
        <div
          aria-hidden
          data-slot='list-item-indicator'
          className='bg-primary text-primary-foreground flex size-5 shrink-0 items-center justify-center rounded-xs group-data-[disabled]/row:opacity-[0.38]'
        >
          <Minus className='size-3.5' strokeWidth={3} />
        </div>
      ) : (
        <ListItemIndicator className='size-5' />
      )}
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  );
}

/** Dropdown menu item with a trailing check, for single choice. */
function DropdownRadioItem({
  className,
  children,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.RadioItem>) {
  const { size } = useContext(DROPDOWN_CONTEXT);

  return (
    <DropdownMenuPrimitive.RadioItem
      className={cn(ROW_BASE, ROW_SIZES[size], 'justify-between', ROW_CHECKED, className)}
      {...props}
    >
      {children}
      <DropdownMenuPrimitive.ItemIndicator>
        <Check aria-hidden className='size-5' />
      </DropdownMenuPrimitive.ItemIndicator>
    </DropdownMenuPrimitive.RadioItem>
  );
}

/** Section label inside a dropdown. UX4G: neutral-500, padding 0.5rem 1rem. */
function DropdownLabel({
  className,
  inset,
  children,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Label> & { inset?: boolean }) {
  return (
    <DropdownMenuPrimitive.Label
      className={cn('px-4 py-2 text-sm text-neutral-500', inset && 'pl-8', className)}
      {...props}
    >
      {children}
    </DropdownMenuPrimitive.Label>
  );
}

/** Divider inside a dropdown. UX4G: margin 0.5rem 0, border-top 1px neutral-200. */
function DropdownSeparator({
  className,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return (
    <DropdownMenuPrimitive.Separator
      className={cn('my-2 h-px bg-neutral-200', className)}
      {...props}
    />
  );
}

/** Keyboard shortcut hint displayed in a dropdown item. */
function DropdownShortcut({ className, children, ...props }: ComponentProps<'span'>) {
  return (
    // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- a hint inside a menu row, which sets the row's type size
    <span
      className={cn('ml-auto text-xs leading-4 font-medium tracking-widest opacity-60', className)}
      {...props}
    >
      {children}
    </span>
  );
}

/* ── Select internals: panel, option rows, selected chips, help text ────────── */

/**
 * The menu panel of a select-style dropdown: a Radix Popover portal and content, as wide as
 * its anchor, with the 3.4 menu look. Use it inside a Popover root whose Anchor is the
 * control, and put a `DropdownOptions` listbox inside. The panel is presentational (not a
 * dialog): the combobox points at the listbox inside it. Shared with Search.
 */
function DropdownPanel({
  className,
  sideOffset = 6,
  align = 'start',
  role = 'presentation',
  children,
  ...props
}: ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        sideOffset={sideOffset}
        align={align}
        role={role}
        className={cn(
          DROPDOWN_MENU_CLASSES,
          'max-h-(--radix-popover-content-available-height) w-(--radix-popover-trigger-width)',
          className,
        )}
        {...props}
      >
        {children}
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  );
}

/**
 * @deprecated Use `DropdownPanel`. In shadcn and Radix, `DropdownMenu` is the action-menu
 * root, so the select panel was renamed; this alias stays until its consumers move.
 */
function DropdownMenu(props: ComponentProps<typeof DropdownPanel>) {
  return <DropdownPanel {...props} />;
}

interface IDropdownOptionsBaseProps extends Omit<ComponentProps<'ul'>, 'defaultValue'> {
  size?: TDropdownSize;
  /** Accessible name of the listbox when no `aria-labelledby` is given. */
  'aria-label'?: string;
}

interface IDropdownOptionsSingleProps extends IDropdownOptionsBaseProps {
  type?: 'single';
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

interface IDropdownOptionsMultipleProps extends IDropdownOptionsBaseProps {
  type: 'multiple';
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}

type TDropdownOptionsProps = IDropdownOptionsSingleProps | IDropdownOptionsMultipleProps;

const OPTIONS_CONTEXT = createContext<'single' | 'multiple'>('single');

/** How long typed characters keep building one typeahead search, as in the WAI-ARIA APG. */
const TYPEAHEAD_RESET_MS = 500;

const ENABLED_OPTION = '[role="option"]:not([aria-disabled="true"]):not(:disabled)';

/**
 * Typeahead for the select's listbox: printable keys build a search string, and focus moves to the next
 * enabled option whose text starts with it. A repeated single letter cycles through matches.
 * Returns a keydown handler; Space only searches once a search has started.
 */
function useTypeahead() {
  const search = useRef('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (event: KeyboardEvent<HTMLUListElement>) => {
    const { key } = event;
    if (key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return;
    if (key === ' ' && search.current === '') return;

    event.preventDefault();
    clearTimeout(timer.current);
    timer.current = setTimeout(() => (search.current = ''), TYPEAHEAD_RESET_MS);

    const next = search.current + key.toLowerCase();
    // "aaa" cycles through the options starting with "a", like a native select.
    const cycling = [...next].every(char => char === next[0]);
    search.current = next;
    const query = cycling ? next[0] : next;

    const options = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(ENABLED_OPTION));
    const current = options.indexOf(document.activeElement as HTMLElement);
    // A new or cycling search starts after the focused option; a longer one may stay on it.
    const start = cycling ? current + 1 : Math.max(current, 0);
    const ordered = [...options.slice(start), ...options.slice(0, start)];
    ordered.find(option => option.textContent?.trim().toLowerCase().startsWith(query))?.focus();
  };
}

const SELECTED_ROW =
  'data-[active]:bg-primary-50 data-[active]:hover:bg-primary-50 data-[active]:active:bg-primary-50 data-[active]:[&_[data-slot=list-item-start]]:text-primary-600';

/**
 * The listbox of a select-style dropdown: a `List` without its card look. It owns the
 * selection (`type`, `value`, `defaultValue`, `onValueChange`) and the arrow-key
 * navigation; fill it with `DropdownOption` rows. `size` sets the single-choice row size
 * (the 3.4 list rows); multiple-choice rows are always 4px 12px.
 */
function DropdownOptions({
  className,
  type = 'single',
  size = 'm',
  ...props
}: TDropdownOptionsProps) {
  return (
    <OPTIONS_CONTEXT.Provider value={type}>
      <List
        {...({ ...props, type, size } as ComponentProps<typeof List>)}
        className={cn('rounded-none bg-transparent py-0 shadow-none dark:shadow-none', className)}
      />
    </OPTIONS_CONTEXT.Provider>
  );
}

interface IDropdownOptionProps
  extends Omit<ComponentProps<typeof ListItemRow>, 'value' | 'asChild'> {
  value: string;
  /** Leading icon. */
  icon?: ReactNode;
}

/**
 * One option row of `DropdownOptions`. In a single list the row ends with a check mark;
 * in a multiple list it starts with a checkbox. Selected rows are tinted.
 */
function DropdownOption({ className, value, icon, children, ...props }: IDropdownOptionProps) {
  const type = useContext(OPTIONS_CONTEXT);
  const multiple = type === 'multiple';

  return (
    <ListItem className={cn(multiple && '[&:not(:first-child)]:mt-1')}>
      <ListItemRow
        value={value}
        className={cn(
          'rounded-[0.25rem]',
          ROW_FOCUS,
          multiple &&
            'min-h-0 gap-2 px-3 py-1 [&_[data-slot=list-item-start]]:gap-2 [&_[data-slot=list-item-start]]:leading-[1.125rem]',
          SELECTED_ROW,
          className,
        )}
        {...props}
      >
        <ListItemStart className='min-w-0'>
          {multiple && <ListItemIndicator className='size-5' />}
          {icon && (
            <div aria-hidden className='flex shrink-0 items-center [&>svg]:size-4'>
              {icon}
            </div>
          )}
          <div className='min-w-0 truncate'>{children}</div>
        </ListItemStart>
        {!multiple && (
          <ListItemEnd>
            <ListItemCheck className='text-primary-600' />
          </ListItemEnd>
        )}
      </ListItemRow>
    </ListItem>
  );
}

interface IDropdownSelectedChipsProps extends ComponentProps<'div'> {
  items: Pick<IDropdownOptionData, 'value' | 'label' | 'disabled'>[];
  size?: TDropdownSize;
  /** Disables every chip's remove button. */
  disabled?: boolean;
  /** Called with the value of the chip whose remove button was pressed. */
  onRemove?: (value: string) => void;
}

interface IDropdownSelectedChipProps {
  item: Pick<IDropdownOptionData, 'value' | 'label' | 'disabled'>;
  disabled?: boolean;
  onRemove?: (value: string) => void;
}

/** One removable chip of `DropdownSelectedChips`. */
function DropdownSelectedChip({ item, disabled, onRemove }: IDropdownSelectedChipProps) {
  const handleRemove = () => onRemove?.(item.value);

  return (
    <Chip
      type='input'
      size='s'
      disabled={disabled || item.disabled}
      removeLabel={`Remove ${item.label}`}
      onRemove={handleRemove}
    >
      {item.label}
    </Chip>
  );
}

/**
 * The selected values of a multiple dropdown as removable input chips. s and m space the
 * chips 8px apart, l 12px, with 4px of padding around the row.
 */
function DropdownSelectedChips({
  className,
  items,
  size = 'm',
  disabled,
  onRemove,
  ...props
}: IDropdownSelectedChipsProps) {
  return (
    <div
      data-slot='dropdown-selected-chips'
      className={cn(
        'flex max-w-full min-w-0 flex-wrap items-center p-1',
        size === 'l' ? 'gap-3' : 'gap-2',
        className,
      )}
      {...props}
    >
      {items.map(item => (
        <DropdownSelectedChip
          key={item.value}
          item={item}
          disabled={disabled}
          onRemove={onRemove}
        />
      ))}
    </div>
  );
}

const HELP_ICONS = {
  default: Info,
  error: CircleAlert,
  success: CircleCheck,
  warning: TriangleAlert,
} as const;

/** 3.4 `--ux4g-dropdown-state-text`: neutral tertiary, or the status text role (800). */
const HELP_TEXT_COLORS = {
  default: 'text-neutral-500 dark:text-neutral-600',
  error: 'text-error-text',
  success: 'text-success-text',
  warning: 'text-warning-text',
} as const;

/** 3.4 `--ux4g-dropdown-state-icon`: neutral tertiary, or the status icon role (600). */
const HELP_ICON_COLORS = {
  default: 'text-neutral-500 dark:text-neutral-600',
  error: 'text-error-icon',
  success: 'text-success-icon',
  warning: 'text-warning-icon',
} as const;

interface IDropdownHelpTextProps extends ComponentProps<'span'> {
  status?: TDropdownStatus;
}

/** Supporting text under the select control, 12/16 with a 12px status icon. */
function DropdownHelpText({
  className,
  status = 'default',
  children,
  ...props
}: IDropdownHelpTextProps) {
  const Icon = HELP_ICONS[status];

  return (
    // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- 3.4's 12/16 regular help text; a plain span avoids the typography dependency
    <span
      className={cn(
        'inline-flex items-center gap-0.5 text-xs leading-4 font-normal tracking-normal',
        HELP_TEXT_COLORS[status],
        className,
      )}
      {...props}
    >
      <Icon aria-hidden className={cn('size-3 shrink-0', HELP_ICON_COLORS[status])} />
      {children}
    </span>
  );
}

/* ── Select ───────────────────────────────────────────────────────────────── */

const SELECT_CONTROL_VARIANTS = cva(
  'bg-neutral-0 flex w-full cursor-pointer items-center justify-between gap-1 rounded-[0.5rem] border border-(color:--dropdown-border) px-3 text-neutral-700 transition-[border-color,box-shadow,background-color] duration-150 ease-in-out hover:border-(color:--dropdown-hover) focus-within:border-(color:--dropdown-focus) focus-within:shadow-[0_0_0_1px_var(--dropdown-focus)] data-[open]:border-(color:--dropdown-focus) data-[open]:shadow-[0_0_0_1px_var(--dropdown-focus)] data-[disabled]:cursor-not-allowed data-[disabled]:border-neutral-200 data-[disabled]:bg-neutral-200 data-[disabled]:text-neutral/25 dark:data-[disabled]:bg-neutral/25 data-[disabled]:shadow-none',
  {
    variants: {
      size: {
        s: 'min-h-8 text-sm',
        m: 'min-h-10 text-sm mobile:min-h-12 mobile:text-base mobile:leading-6',
        l: 'min-h-12 text-base',
      },
      status: {
        default:
          '[--dropdown-border:var(--color-neutral-200)] [--dropdown-hover:var(--color-neutral-300)] [--dropdown-focus:var(--color-primary-600)]',
        error:
          '[--dropdown-border:var(--color-error-600)] [--dropdown-hover:var(--color-error-600)] [--dropdown-focus:var(--color-error-600)]',
        success:
          '[--dropdown-border:var(--color-success-600)] [--dropdown-hover:var(--color-success-600)] [--dropdown-focus:var(--color-success-600)]',
        warning:
          '[--dropdown-border:var(--color-warning-600)] [--dropdown-hover:var(--color-warning-600)] [--dropdown-focus:var(--color-warning-600)]',
      },
      multiple: {
        true: 'py-1',
        false: '',
      },
    },
    compoundVariants: [{ size: 'l', multiple: true, className: 'py-1.5' }],
    defaultVariants: { size: 'm', status: 'default', multiple: false },
  },
);

const CARET_SIZES = {
  s: 'size-4',
  m: 'size-[1.125rem] mobile:size-4',
  l: 'size-5',
} as const;
const LEADING_ICON_SIZES = {
  s: '[&>svg]:size-3.5',
  m: '[&>svg]:size-4',
  l: '[&>svg]:size-5',
} as const;

/** The hidden native select only mirrors the value; the combobox changes it. */
function ignoreNativeChange() {}

/** Normalises a single or multiple selection value to an array. */
function toArray(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

/** Every prop of both select kinds, for reading inside the component. */
interface IDropdownSelectFlatProps extends IDropdownSelectBaseProps {
  type?: 'single' | 'multiple';
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[]) => void;
}

/** The `trigger='select'` dropdown: a combobox button that opens a listbox. */
function DropdownSelect(props: TDropdownSelectProps) {
  const {
    type = 'single',
    size = 'm',
    status = 'default',
    disabled,
    placeholder = 'Please select..',
    icon,
    helpText,
    options,
    value,
    defaultValue,
    onValueChange,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    name,
    form,
    required,
    id,
    className,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
  } = props as IDropdownSelectFlatProps;

  const generatedId = useId();
  const comboboxId = id ?? `${generatedId}-combobox`;
  const listboxId = `${generatedId}-listbox`;
  const helpId = `${generatedId}-help`;
  const multiple = type === 'multiple';

  const [internalValue, setInternalValue] = useState<string[]>(() => toArray(defaultValue));
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const selected = value === undefined ? internalValue : toArray(value);
  const open = openProp ?? internalOpen;

  const triggerRef = useRef<HTMLButtonElement>(null);
  // Set when the last chip is removed: its remove button unmounts and the caret-only
  // combobox is swapped for the full one, so focus has to be put on the new combobox.
  const focusComboboxRef = useRef(false);

  const setOpen = (next: boolean) => {
    if (disabled && next) return;
    if (openProp === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const commit = (next: string[]) => {
    if (value === undefined) setInternalValue(next);
    (onValueChange as ((v: string | string[]) => void) | undefined)?.(multiple ? next : next[0]);
  };

  // Removing a chip with neighbours moves focus to the next chip (Chip does that itself).
  const handleRemove = (item: string) => {
    const next = selected.filter(v => v !== item);
    focusComboboxRef.current = next.length === 0;
    commit(next);
  };

  const focusCombobox = () => triggerRef.current?.focus();

  const handleListChange = (next: string | string[]) => {
    commit(toArray(next));
    if (!multiple) setOpen(false);
  };

  // The listbox lives in a portal at the end of <body>, so the browser's Tab would leave
  // for whatever follows the portal. Close instead; Radix returns focus to the combobox.
  const typeahead = useTypeahead();

  const handleListKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    if (event.key !== 'Tab') {
      typeahead(event);
      return;
    }
    event.preventDefault();
    setOpen(false);
  };

  const selectedItems = selected.map(
    item => options.find(option => option.value === item) ?? { value: item, label: item },
  );
  const hasChips = multiple && selectedItems.length > 0;

  useEffect(() => {
    if (!focusComboboxRef.current) return;
    focusComboboxRef.current = false;
    // A controlled parent may keep the chip; then focus stays on its remove button.
    if (!hasChips) triggerRef.current?.focus();
  });

  const current = !multiple ? options.find(option => option.value === selected[0]) : undefined;
  const selectedText = selectedItems.map(item => item.label).join(', ');

  const valueText = current?.label ?? placeholder;
  const showHelp = helpText !== undefined && helpText !== null && helpText !== false;

  const leading = icon ? (
    <div aria-hidden className={cn('flex shrink-0 items-center', LEADING_ICON_SIZES[size])}>
      {current?.icon ?? icon}
    </div>
  ) : null;

  // The single list stays uncontrolled until something is selected, so it keeps a tab stop.
  const optionsProps = (
    multiple
      ? { type: 'multiple', value: selected, onValueChange: handleListChange }
      : { type: 'single', value: selected[0], onValueChange: handleListChange }
  ) as TDropdownOptionsProps;

  const triggerProps = {
    ref: triggerRef,
    type: 'button' as const,
    role: 'combobox' as const,
    id: comboboxId,
    disabled,
    'aria-haspopup': 'listbox' as const,
    'aria-expanded': open,
    'aria-controls': open ? listboxId : undefined,
    'aria-required': required ? true : undefined,
    'aria-invalid': status === 'error' ? true : undefined,
    'aria-describedby': showHelp ? helpId : undefined,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
      if (!open && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
        event.preventDefault();
        setOpen(true);
      }
    },
  };

  const caret = (
    <ChevronDown
      aria-hidden
      className={cn(
        'group-data-[disabled]/dropdown:text-neutral/25 shrink-0 text-neutral-700 transition-transform duration-150 ease-in-out group-data-[open]/dropdown:rotate-180 motion-reduce:transition-none',
        CARET_SIZES[size],
      )}
    />
  );

  /** A click on the empty part of a chips control opens the menu. */
  const handleControlClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) setOpen(!open);
  };

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <div
        data-slot='dropdown'
        data-open={open ? '' : undefined}
        data-disabled={disabled ? '' : undefined}
        className={cn('group/dropdown relative inline-flex w-full flex-col gap-1', className)}
      >
        <PopoverPrimitive.Anchor asChild>
          <div
            data-slot='dropdown-control'
            data-open={open ? '' : undefined}
            data-disabled={disabled ? '' : undefined}
            className={cn(SELECT_CONTROL_VARIANTS({ size, status, multiple: hasChips }))}
          >
            {hasChips ? (
              <>
                <DropdownSelectedChips
                  items={selectedItems}
                  size={size}
                  disabled={disabled}
                  onRemove={handleRemove}
                  onClick={handleControlClick}
                  className='flex-1'
                />
                <PopoverPrimitive.Trigger
                  {...triggerProps}
                  className='flex shrink-0 cursor-[inherit] items-center self-stretch px-0 focus-visible:outline-hidden'
                >
                  {/* The combobox's value: the chips are outside it. */}
                  {/* eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- screen-reader-only value text */}
                  <span className='sr-only'>{selectedText}</span>
                  {caret}
                </PopoverPrimitive.Trigger>
              </>
            ) : (
              <PopoverPrimitive.Trigger
                {...triggerProps}
                className='flex min-w-0 flex-1 cursor-[inherit] items-center gap-1 self-stretch text-left focus-visible:outline-hidden'
              >
                {leading}
                <div
                  className={cn(
                    'min-w-0 flex-1 truncate',
                    current
                      ? 'text-neutral group-data-[disabled]/dropdown:text-neutral/25'
                      : 'group-data-[disabled]/dropdown:text-neutral/25 text-neutral-500 dark:text-neutral-600',
                  )}
                >
                  {valueText}
                </div>
                {caret}
              </PopoverPrimitive.Trigger>
            )}
          </div>
        </PopoverPrimitive.Anchor>

        {multiple && (
          // 3.4 marks its chips row aria-live; this region stays mounted so changes are heard.
          <div role='status' className='sr-only'>
            {selectedText && `${selectedText} selected`}
          </div>
        )}

        {showHelp && (
          <DropdownHelpText
            id={helpId}
            status={status}
            className='group-data-[open]/dropdown:hidden'
          >
            {helpText}
          </DropdownHelpText>
        )}

        {(name !== undefined || required) && (
          // Form value and `required` check, as Radix Select does. Focus that lands here
          // (a failed `required` check) moves to the combobox.
          <select
            aria-hidden
            tabIndex={-1}
            name={name}
            form={form}
            required={required}
            disabled={disabled}
            multiple={multiple}
            value={multiple ? selected : (selected[0] ?? '')}
            onChange={ignoreNativeChange}
            onFocus={focusCombobox}
            className='pointer-events-none absolute bottom-0 left-0 size-px opacity-0'
          >
            {!multiple && <option value='' />}
            {options.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        )}
      </div>

      <DropdownPanel>
        <DropdownOptions
          {...optionsProps}
          size={size}
          id={listboxId}
          // Named after the combobox unless a name is given, so a <label htmlFor> names both.
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby ?? (ariaLabel ? undefined : comboboxId)}
          onKeyDown={handleListKeyDown}
        >
          {options.map(option => (
            <DropdownOption
              key={option.value}
              value={option.value}
              icon={option.icon}
              disabled={option.disabled}
            >
              {option.label}
            </DropdownOption>
          ))}
        </DropdownOptions>
      </DropdownPanel>
    </PopoverPrimitive.Root>
  );
}

export {
  Dropdown,
  DropdownTrigger,
  DropdownContent,
  DropdownItem,
  DropdownCheckboxItem,
  DropdownRadioItem,
  DropdownLabel,
  DropdownSeparator,
  DropdownShortcut,
  DropdownGroup,
  DropdownPortal,
  DropdownSub,
  DropdownSubContent,
  DropdownSubTrigger,
  DropdownRadioGroup,
  // Select internals, shared with Search.
  DropdownPanel,
  DropdownMenu,
  DropdownOptions,
  DropdownOption,
};
export type { IDropdownOptionData, TDropdownSize, TDropdownStatus };
