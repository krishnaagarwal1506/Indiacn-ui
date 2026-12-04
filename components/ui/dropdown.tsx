'use client';

import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { cva, type VariantProps } from 'class-variance-authority';
import {
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  EllipsisVertical,
  Info,
  TriangleAlert,
} from 'lucide-react';
import {
  ComponentProps,
  createContext,
  KeyboardEvent,
  MouseEvent,
  ReactNode,
  useContext,
  useId,
  useMemo,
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
import { Label2 } from '@/components/ui/typography';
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
 */

type TDropdownSize = 's' | 'm' | 'l';
type TDropdownStatus = 'default' | 'error' | 'success' | 'warning';

const MENU_SHADOW =
  'shadow-[0_4px_8px_0_rgb(0_0_0/0.08),0_1px_2px_0_rgb(0_0_0/0.04)] dark:shadow-[0_4px_8px_0_rgb(0_0_0/0.3),0_1px_2px_0_rgb(0_0_0/0.2)]';

const MENU_ANIMATION =
  'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95';

/** Classes of the menu panel. Shared by the action menus and the select listbox. */
const DROPDOWN_MENU_CLASSES = cn(
  'bg-neutral-0 text-neutral z-50 overflow-x-hidden overflow-y-auto rounded-[0.5rem] py-1',
  MENU_SHADOW,
  MENU_ANIMATION,
);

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
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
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
          <ChevronDown
            aria-hidden
            className='transition-transform duration-150 ease-in-out group-data-[state=open]/dropdown-trigger:rotate-180'
          />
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

const ROW_BASE =
  'group/row relative flex w-full cursor-pointer items-center gap-3 rounded-[0.25rem] text-neutral outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:text-neutral/25 data-[highlighted]:bg-neutral-200 active:bg-neutral-300 dark:data-[highlighted]:bg-neutral-100 dark:active:bg-neutral-200';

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
        'data-[state=open]:bg-neutral-200 dark:data-[state=open]:bg-neutral-100',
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

/** Dropdown menu item with a checkbox, for multiple choice. */
function DropdownCheckboxItem({
  className,
  children,
  checked,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem>) {
  const { size } = useContext(DROPDOWN_CONTEXT);

  return (
    <DropdownMenuPrimitive.CheckboxItem
      className={cn(ROW_BASE, ROW_SIZES[size], ROW_CHECKED, className)}
      checked={checked}
      data-active={checked ? '' : undefined}
      {...props}
    >
      <ListItemIndicator className='size-5' />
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
function DropdownShortcut({ className, children, ...props }: ComponentProps<'div'>) {
  return (
    <Label2 className={cn('ml-auto tracking-widest opacity-60', className)} {...props}>
      {children}
    </Label2>
  );
}

/* ── Shared internals: select menu, option rows, selected chips, help text ── */

/**
 * The menu panel of a select-style dropdown: a Radix Popover portal and content, as wide as
 * its anchor, with the 3.4 menu look. Use it inside a `Popover` root whose `PopoverAnchor`
 * is the control, and put a `DropdownOptions` listbox inside. The panel is presentational
 * (not a dialog): the combobox points at the listbox inside it.
 */
function DropdownMenu({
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
          'max-h-(--radix-popover-content-available-height) w-(--radix-popover-trigger-width) outline-none',
          className,
        )}
        {...props}
      >
        {children}
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  );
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

const HELP_VARIANTS = cva('inline-flex items-center gap-0.5 font-normal tracking-normal', {
  variants: {
    size: {
      s: 'text-xs leading-4 [&>svg]:size-3',
      m: 'text-xs leading-4 [&>svg]:size-3',
      l: 'text-xs leading-4 [&>svg]:size-3',
    },
    status: {
      default: 'text-neutral-500 dark:text-neutral-600',
      error: 'text-error-800 dark:text-error-600',
      success: 'text-success-800 dark:text-success-600',
      warning: 'text-warning-800 dark:text-warning-600',
    },
  },
  defaultVariants: { size: 'm', status: 'default' },
});

interface IDropdownHelpTextProps
  extends Omit<ComponentProps<'span'>, 'color'>,
    VariantProps<typeof HELP_VARIANTS> {}

/** Supporting text under a select control, with a status icon. */
function DropdownHelpText({
  className,
  size,
  status = 'default',
  children,
  ...props
}: IDropdownHelpTextProps) {
  const Icon = HELP_ICONS[status ?? 'default'];

  return (
    <Label2 className={cn(HELP_VARIANTS({ size, status }), className)} {...props}>
      <Icon aria-hidden className='shrink-0' />
      {children}
    </Label2>
  );
}

/* ── Select ───────────────────────────────────────────────────────────────── */

const SELECT_CONTROL_VARIANTS = cva(
  'bg-neutral-0 flex w-full cursor-pointer items-center justify-between gap-1 rounded-[0.5rem] border border-(color:--dropdown-border) px-3 text-neutral-700 transition-[border-color,box-shadow,background-color] duration-150 ease-in-out hover:border-(color:--dropdown-hover) focus-within:border-(color:--dropdown-focus) focus-within:shadow-[0_0_0_1px_var(--dropdown-focus)] data-[open]:border-(color:--dropdown-focus) data-[open]:shadow-[0_0_0_1px_var(--dropdown-focus)] data-[disabled]:cursor-not-allowed data-[disabled]:border-neutral-200 data-[disabled]:bg-neutral-200 data-[disabled]:text-neutral/25 dark:data-[disabled]:bg-neutral/25 data-[disabled]:shadow-none',
  {
    variants: {
      size: {
        s: 'min-h-8 text-sm',
        m: 'min-h-10 text-sm [@media(max-width:768px)]:min-h-12 [@media(max-width:768px)]:text-base [@media(max-width:768px)]:leading-6',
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
  m: 'size-[1.125rem] [@media(max-width:768px)]:size-4',
  l: 'size-5',
} as const;
const LEADING_ICON_SIZES = {
  s: '[&>svg]:size-3.5',
  m: '[&>svg]:size-4',
  l: '[&>svg]:size-5',
} as const;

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
    id,
    className,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
  } = props as IDropdownSelectFlatProps;

  const generatedId = useId();
  const listboxId = `${generatedId}-listbox`;
  const helpId = `${generatedId}-help`;
  const multiple = type === 'multiple';

  const [internalValue, setInternalValue] = useState<string[]>(() => toArray(defaultValue));
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const selected = value === undefined ? internalValue : toArray(value);
  const open = openProp ?? internalOpen;

  const setOpen = (next: boolean) => {
    if (disabled && next) return;
    if (openProp === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const commit = (next: string[]) => {
    if (value === undefined) setInternalValue(next);
    (onValueChange as ((v: string | string[]) => void) | undefined)?.(multiple ? next : next[0]);
  };

  const handleRemove = (item: string) => commit(selected.filter(v => v !== item));

  const handleListChange = (next: string | string[]) => {
    commit(toArray(next));
    if (!multiple) setOpen(false);
  };

  const selectedItems = selected.map(
    item => options.find(option => option.value === item) ?? { value: item, label: item },
  );
  const hasChips = multiple && selectedItems.length > 0;
  const current = !multiple ? options.find(option => option.value === selected[0]) : undefined;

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
    type: 'button' as const,
    role: 'combobox' as const,
    id,
    disabled,
    'aria-haspopup': 'listbox' as const,
    'aria-expanded': open,
    'aria-controls': open ? listboxId : undefined,
    'aria-invalid': status === 'error' ? true : undefined,
    'aria-describedby': showHelp ? helpId : undefined,
    'aria-labelledby': ariaLabelledby,
    onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
      if (!open && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
        event.preventDefault();
        setOpen(true);
      }
    },
    className:
      'flex min-w-0 flex-1 cursor-[inherit] items-center gap-1 self-stretch text-left outline-none',
  };

  const caret = (
    <ChevronDown
      aria-hidden
      className={cn(
        'group-data-[disabled]/dropdown:text-neutral/25 shrink-0 text-neutral-700 transition-transform duration-150 ease-in-out group-data-[open]/dropdown:rotate-180',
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
                  aria-label={ariaLabel ?? placeholder}
                  className='flex shrink-0 cursor-[inherit] items-center self-stretch px-0 outline-none'
                >
                  {caret}
                </PopoverPrimitive.Trigger>
              </>
            ) : (
              <PopoverPrimitive.Trigger {...triggerProps} aria-label={ariaLabel}>
                {leading}
                <div
                  className={cn(
                    'min-w-0 flex-1 truncate',
                    current
                      ? 'text-neutral group-data-[disabled]/dropdown:text-neutral/25'
                      : 'group-data-[disabled]/dropdown:text-neutral/25 dark:group-data-[disabled]/dropdown:text-neutral/25 text-neutral-500 dark:text-neutral-600',
                  )}
                >
                  {valueText}
                </div>
                {caret}
              </PopoverPrimitive.Trigger>
            )}
          </div>
        </PopoverPrimitive.Anchor>

        {showHelp && (
          <DropdownHelpText
            id={helpId}
            size={size}
            status={status}
            className='group-data-[open]/dropdown:hidden'
          >
            {helpText}
          </DropdownHelpText>
        )}
      </div>

      <DropdownMenu>
        <DropdownOptions
          {...optionsProps}
          size={size}
          id={listboxId}
          aria-label={ariaLabel ?? placeholder}
          aria-labelledby={ariaLabelledby}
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
      </DropdownMenu>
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
  // Shared internals, reused by Select Option and Combobox.
  DROPDOWN_MENU_CLASSES,
  DropdownHelpText,
  DropdownMenu,
  DropdownOption,
  DropdownOptions,
  DropdownSelectedChips,
};
export type { IDropdownOptionData, TDropdownSize, TDropdownStatus };
