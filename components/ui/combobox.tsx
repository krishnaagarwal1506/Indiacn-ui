'use client';

import * as PopoverPrimitive from '@radix-ui/react-popover';
import { cva } from 'class-variance-authority';
import { Check, ChevronDown } from 'lucide-react';
import {
  ChangeEvent,
  ComponentProps,
  FocusEvent,
  KeyboardEvent,
  MouseEvent,
  ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';

import { Chip } from '@/components/ui/chip';
import { DropdownPanel, type IDropdownOptionData } from '@/components/ui/dropdown';
import { InputMessage, type TInputStatus } from '@/components/ui/input';
import { matchesSearch, type TSearchFilter } from '@/components/ui/search';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 combobox: a field you type in, with a list that filters as you do. Heights
 * 32 / 40 / 48px (s, m, l), 14 / 14 / 16px text, 12px side padding, 8px radius, a 1px
 * neutral-200 border (neutral-300 on hover). Focused or open, the border and a 1px ring are
 * primary, or the status 600 step. The leading icon is 14 / 16 / 20px, the caret 16 / 18 /
 * 20px; it turns while open. Menu: 6px below, 8px radius, l2 shadow, 4px block padding, at
 * most 200px tall. Rows are 4px 12px with a 4px radius; hover is neutral-200, a chosen row is
 * primary-50 with primary text and a check, and multiple rows start with a checkbox and are
 * 4px apart. Chosen values of a multiple combobox are removable chips before the input, 8px
 * apart (12px at l). Help text is 12/16 (14/20 at l) and hides while the menu is open.
 *
 * Departures from 3.4:
 * - 3.4 puts buttons in the list and moves focus onto them. Here focus stays in the input and
 *   `aria-activedescendant` points at the current option, the WAI-ARIA combobox pattern, so
 *   you can go on typing after using the arrow keys.
 * - The current option also has a primary inset outline: 3.4's hover fill alone is 1.3:1.
 * - Rows are at least 32px tall, a safer touch target than 3.4's 26px.
 * - When nothing matches, the menu says so. 3.4 shows an empty panel.
 */

type TComboboxSize = 's' | 'm' | 'l';
type TComboboxStatus = TInputStatus;
type TComboboxOption = IDropdownOptionData;

const COMBOBOX_VARIANTS = cva(
  'bg-neutral-0 flex w-full cursor-text items-center gap-1 rounded-[0.5rem] border border-(color:--combobox-border) px-3 text-neutral-700 transition-[border-color,box-shadow,background-color] duration-150 ease-in-out hover:border-(color:--combobox-hover) focus-within:border-(color:--combobox-focus) focus-within:shadow-[0_0_0_1px_var(--combobox-focus)] data-[disabled]:pointer-events-none data-[disabled]:border-neutral-200 data-[disabled]:bg-neutral-200 data-[disabled]:text-neutral/25 motion-reduce:transition-none dark:data-[disabled]:bg-neutral/25',
  {
    variants: {
      size: {
        s: 'min-h-8 text-sm',
        m: 'min-h-10 text-sm',
        l: 'min-h-12 text-base',
      },
      status: {
        default:
          '[--combobox-border:var(--color-neutral-200)] [--combobox-focus:var(--color-primary-600)] [--combobox-hover:var(--color-neutral-300)]',
        error:
          '[--combobox-border:var(--color-error-600)] [--combobox-focus:var(--color-error-600)] [--combobox-hover:var(--color-error-600)]',
        success:
          '[--combobox-border:var(--color-success-600)] [--combobox-focus:var(--color-success-600)] [--combobox-hover:var(--color-success-600)]',
        warning:
          '[--combobox-border:var(--color-warning-600)] [--combobox-focus:var(--color-warning-600)] [--combobox-hover:var(--color-warning-600)]',
      },
      multiple: { true: 'py-1', false: '' },
    },
    compoundVariants: [{ size: 'l', multiple: true, className: 'py-1.5' }],
    defaultVariants: { size: 'm', status: 'default', multiple: false },
  },
);

const CARET_SIZES = { s: 'size-4', m: 'size-[1.125rem]', l: 'size-5' } as const;
const ICON_SIZES = {
  s: '[&>svg]:size-3.5',
  m: '[&>svg]:size-4',
  l: '[&>svg]:size-5',
} as const;

interface IComboboxBaseProps
  extends Omit<
    ComponentProps<'input'>,
    'value' | 'defaultValue' | 'size' | 'type' | 'onChange' | 'children' | 'ref'
  > {
  options: TComboboxOption[];
  size?: TComboboxSize;
  /** Border and help text colour. `error` also sets `aria-invalid`. */
  status?: TComboboxStatus;
  /** How typed text filters the options, as in `Search`. */
  filter?: TSearchFilter;
  /** Leading icon of the field. */
  icon?: ReactNode;
  /** Supporting text under the field, in the colour of `status`. */
  helpText?: ReactNode;
  /** Shown in the menu when no option matches. */
  emptyText?: string;
  /** Called as the typed text changes, for example to load options. Use it with `filter='none'`. */
  onInputValueChange?: (text: string) => void;
  onOpenChange?: (open: boolean) => void;
}

interface IComboboxSingleProps extends IComboboxBaseProps {
  type?: 'single';
  /** The chosen value; an empty string for none. */
  value?: string;
  defaultValue?: string;
  /** Called with the chosen value, or an empty string when the field is emptied. */
  onValueChange?: (value: string) => void;
}

interface IComboboxMultipleProps extends IComboboxBaseProps {
  type: 'multiple';
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}

type TComboboxProps = IComboboxSingleProps | IComboboxMultipleProps;

/** Every prop of both kinds, for reading inside the component. */
interface IComboboxFlatProps extends IComboboxBaseProps {
  type?: 'single' | 'multiple';
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[]) => void;
}

/** A selection as a list. An empty string is no selection. */
function toList(value: string | string[] | undefined): string[] {
  if (Array.isArray(value)) return value;
  return value ? [value] : [];
}

/** The hidden select only mirrors the value. */
function ignoreNativeChange() {}

interface IComboboxOptionRowProps {
  id: string;
  option: TComboboxOption;
  selected: boolean;
  active: boolean;
  multiple: boolean;
  onPick: (option: TComboboxOption) => void;
}

/** One row of the list. */
function ComboboxOptionRow({
  id,
  option,
  selected,
  active,
  multiple,
  onPick,
}: IComboboxOptionRowProps) {
  const ref = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (active) ref.current?.scrollIntoView?.({ block: 'nearest' });
  }, [active]);

  const handleClick = () => {
    if (!option.disabled) onPick(option);
  };

  return (
    // The keyboard is handled on the input, which keeps focus.
    <li
      ref={ref}
      id={id}
      role='option'
      aria-selected={selected}
      aria-disabled={option.disabled || undefined}
      data-active={active ? '' : undefined}
      onClick={handleClick}
      className={cn(
        'text-neutral hover:bg-neutral-subtle flex min-h-8 cursor-pointer items-center gap-2 rounded-[0.25rem] px-3 py-1 text-sm leading-[1.125rem]',
        active && 'bg-neutral-subtle shadow-[inset_0_0_0_2px_var(--primary)]',
        selected && 'bg-primary-50 text-primary-600 hover:bg-primary-50',
        option.disabled && 'text-neutral/25 cursor-not-allowed hover:bg-transparent',
      )}
    >
      {multiple && (
        <div
          aria-hidden
          className={cn(
            'flex size-5 shrink-0 items-center justify-center rounded-xs border border-neutral-500',
            selected && 'bg-primary text-primary-foreground border-transparent',
            option.disabled && 'opacity-[0.38]',
          )}
        >
          {selected && <Check className='size-3.5' strokeWidth={3} />}
        </div>
      )}
      {option.icon && (
        <div aria-hidden className='flex shrink-0 items-center [&>svg]:size-4'>
          {option.icon}
        </div>
      )}
      <div className='min-w-0 flex-1 truncate'>{option.label}</div>
      {!multiple && selected && <Check aria-hidden className='size-5 shrink-0' />}
    </li>
  );
}

interface IComboboxChipProps {
  item: TComboboxOption;
  onRemove: (value: string) => void;
  disabled?: boolean;
}

/** One chosen value of a multiple combobox. */
function ComboboxChip({ item, onRemove, disabled }: IComboboxChipProps) {
  const handleRemove = () => onRemove(item.value);

  return (
    <Chip
      type='input'
      size='s'
      disabled={disabled}
      removeLabel={`Remove ${item.label}`}
      onRemove={handleRemove}
      className='max-w-full'
    >
      {item.label}
    </Chip>
  );
}

/**
 * A field that filters a list of options as you type (UX4G 3.4 Combobox), for one choice or,
 * with `type='multiple'`, several shown as removable chips.
 *
 * Only listed options can be chosen: leaving a single combobox puts the text back to the
 * chosen option, and deleting the text clears the choice. Name it with a `Label`,
 * `FormField` or `aria-label`.
 */
function Combobox(props: TComboboxProps) {
  const {
    type = 'single',
    options,
    value,
    defaultValue,
    onValueChange,
    size = 'm',
    status = 'default',
    filter = 'contains',
    icon,
    helpText,
    emptyText = 'No results found',
    onInputValueChange,
    onOpenChange,
    placeholder = 'Start typing..',
    disabled,
    required,
    name,
    form,
    id,
    className,
    onKeyDown,
    onFocus,
    onBlur,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    'aria-invalid': ariaInvalid = status === 'error' ? true : undefined,
    ...rest
  } = props as IComboboxFlatProps;

  const multiple = type === 'multiple';
  const baseId = useId();
  const inputId = id ?? `${baseId}-input`;
  const listboxId = `${baseId}-listbox`;
  const helpId = `${baseId}-help`;

  const inputRef = useRef<HTMLInputElement>(null);
  const controlRef = useRef<HTMLDivElement>(null);

  const [internal, setInternal] = useState(() => toList(defaultValue));
  const [internalOpen, setInternalOpen] = useState(false);
  const open = internalOpen && !disabled;
  /** Typed text; `null` while the field shows the current choice. */
  const [query, setQuery] = useState<string | null>(null);
  const [activeValue, setActiveValue] = useState<string | null>(null);

  /** Options chosen so far, for their labels: loaded options may leave `options` again. */
  const [picked, setPicked] = useState<TComboboxOption[]>([]);

  const selected = value === undefined ? internal : toList(value);
  const selectedItems: TComboboxOption[] = selected.map(
    item =>
      options.find(option => option.value === item) ??
      picked.find(option => option.value === item) ?? { value: item, label: item },
  );
  const selectedText = selectedItems.map(item => item.label).join(', ');

  const text = query ?? (multiple ? '' : selectedText);
  const results = options.filter(option => matchesSearch(option.label, query ?? '', filter));
  const enabled = results.filter(option => !option.disabled);
  const activeIndex = results.findIndex(option => option.value === activeValue);
  const optionId = (index: number) => `${listboxId}-${index}`;

  const showHelp = helpText !== undefined && helpText !== null && helpText !== false;
  const hasChips = multiple && selectedItems.length > 0;

  const setOpen = (next: boolean) => {
    if (next === open || (next && disabled)) return;
    setInternalOpen(next);
    if (!next) setActiveValue(null);
    onOpenChange?.(next);
  };

  const commit = (next: string[]) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(multiple ? next : (next[0] ?? ''));
  };

  const changeQuery = (next: string | null) => {
    setQuery(next);
    if ((next ?? '') !== (query ?? '')) onInputValueChange?.(next ?? '');
  };

  /** Closes the list and drops typed text that was not turned into a choice. */
  const close = () => {
    changeQuery(null);
    setOpen(false);
  };

  const pick = (option: TComboboxOption) => {
    setPicked(known => [...known.filter(item => item.value !== option.value), option]);
    if (multiple) {
      commit(
        selected.includes(option.value)
          ? selected.filter(item => item !== option.value)
          : [...selected, option.value],
      );
      changeQuery(null);
      setActiveValue(option.value);
      return;
    }
    if (selected[0] !== option.value) commit([option.value]);
    changeQuery(null);
    setOpen(false);
  };

  const handleRemove = (item: string) => {
    const next = selected.filter(other => other !== item);
    commit(next);
    // With chips left, Chip moves focus to its neighbour.
    if (next.length === 0) inputRef.current?.focus();
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value;
    changeQuery(next);
    setOpen(true);
    // Deleting the text of a single combobox clears the choice.
    if (!multiple && next === '' && selected.length > 0) commit([]);
    // The first match becomes current, so Enter picks it. Not for an emptied field.
    const first = options.find(
      option => !option.disabled && matchesSearch(option.label, next, filter),
    );
    setActiveValue(next.trim() === '' ? null : (first?.value ?? null));
  };

  const moveActive = (step: 1 | -1) => {
    if (enabled.length === 0) return;
    const current = enabled.findIndex(option => option.value === activeValue);
    const start = step === 1 ? 0 : enabled.length - 1;
    const index = current === -1 ? start : (current + step + enabled.length) % enabled.length;
    setActiveValue(enabled[index].value);
  };

  const handleArrow = (step: 1 | -1) => {
    if (open) {
      moveActive(step);
      return;
    }
    setOpen(true);
    // Opening starts on the choice, if there is one.
    const chosen = enabled.find(option => selected.includes(option.value));
    if (chosen) setActiveValue(chosen.value);
    else moveActive(step);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    // While an input method is composing (Hindi, Tamil…), its keys are not ours.
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      handleArrow(event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Enter' && open) {
      // An open list takes Enter, so it does not submit the form.
      event.preventDefault();
      const option = results[activeIndex];
      if (option && !option.disabled) pick(option);
    } else if (event.key === 'Backspace' && multiple && text === '' && selected.length > 0) {
      commit(selected.slice(0, -1));
    }
  };

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    onBlur?.(event);
    close();
  };

  /** A press on the field, icon or caret goes to the input and toggles or opens the list. */
  const handleControlMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target as Element;
    if (disabled || event.button !== 0 || target.closest('button')) return;
    if (target === inputRef.current) {
      setOpen(true);
      return;
    }
    event.preventDefault();
    inputRef.current?.focus();
    if (open) close();
    else setOpen(true);
  };

  /** Pressing a row or the menu's scrollbar must not take focus from the input. */
  const keepFocus = (event: MouseEvent) => event.preventDefault();

  const handleOpenChange = (next: boolean) => {
    if (!next) close();
  };

  const preventAutoFocus = (event: Event) => event.preventDefault();

  const handleInteractOutside = (event: Event) => {
    if (event.target instanceof Node && controlRef.current?.contains(event.target)) {
      event.preventDefault();
    }
  };

  const focusInput = () => inputRef.current?.focus();

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={handleOpenChange}>
      <div
        data-slot='combobox'
        data-open={open ? '' : undefined}
        className={cn('group/combobox relative flex w-full flex-col gap-1', className)}
      >
        <PopoverPrimitive.Anchor asChild>
          {/* The input is the control; a press on the space around it is a pointer shortcut. */}
          <div
            ref={controlRef}
            data-slot='combobox-control'
            data-disabled={disabled ? '' : undefined}
            className={cn(COMBOBOX_VARIANTS({ size, status, multiple: hasChips }))}
            onMouseDown={handleControlMouseDown}
          >
            <div
              className={cn(
                'flex min-w-0 flex-1 flex-wrap items-center',
                hasChips ? (size === 'l' ? 'gap-3' : 'gap-2') : 'gap-1',
              )}
            >
              {multiple &&
                selectedItems.map(item => (
                  <ComboboxChip
                    key={item.value}
                    item={item}
                    disabled={disabled}
                    onRemove={handleRemove}
                  />
                ))}
              {icon && !hasChips && (
                <div aria-hidden className={cn('flex shrink-0 items-center', ICON_SIZES[size])}>
                  {icon}
                </div>
              )}
              <input
                autoComplete='off'
                spellCheck={false}
                {...rest}
                ref={inputRef}
                id={inputId}
                type='text'
                role='combobox'
                aria-autocomplete='list'
                aria-haspopup='listbox'
                aria-expanded={open}
                aria-controls={open && results.length > 0 ? listboxId : undefined}
                aria-activedescendant={open && activeIndex >= 0 ? optionId(activeIndex) : undefined}
                aria-required={required || undefined}
                aria-invalid={ariaInvalid}
                aria-label={ariaLabel}
                aria-labelledby={ariaLabelledby}
                aria-describedby={
                  [ariaDescribedby, showHelp && helpId].filter(Boolean).join(' ') || undefined
                }
                disabled={disabled}
                placeholder={hasChips ? undefined : placeholder}
                value={text}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                onFocus={onFocus}
                onBlur={handleBlur}
                className={cn(
                  'text-neutral disabled:text-neutral/25 disabled:placeholder:text-neutral/25 min-w-0 flex-1 truncate bg-transparent placeholder:text-neutral-500 focus-visible:outline-hidden dark:placeholder:text-neutral-600',
                  multiple && 'min-w-24',
                )}
              />
            </div>
            <ChevronDown
              aria-hidden
              className={cn(
                'shrink-0 cursor-pointer transition-transform duration-150 ease-in-out group-data-[open]/combobox:rotate-180 motion-reduce:transition-none',
                CARET_SIZES[size],
              )}
            />
          </div>
        </PopoverPrimitive.Anchor>

        {/* Mounted with the field, so changes are announced. */}
        <div role='status' className='sr-only'>
          {open && results.length === 0
            ? emptyText
            : multiple && selectedText
              ? `${selectedText} selected`
              : ''}
        </div>

        {showHelp && (
          <InputMessage
            id={helpId}
            size={size === 'l' ? 'l' : 's'}
            status={status}
            className='mt-0 group-data-[open]/combobox:hidden'
          >
            {helpText}
          </InputMessage>
        )}

        {(name !== undefined || required) && (
          // Form value and the `required` check. Focus that lands here (a failed check) moves
          // to the input.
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
            onFocus={focusInput}
            className='pointer-events-none absolute bottom-0 left-0 size-px opacity-0'
          >
            {!multiple && <option value='' />}
            {/* The choices only: with `filter='none'` a choice may have left `options`. */}
            {selectedItems.map(item => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        )}
      </div>

      <DropdownPanel
        className='max-h-[min(12.5rem,var(--radix-popover-content-available-height))]'
        onOpenAutoFocus={preventAutoFocus}
        onCloseAutoFocus={preventAutoFocus}
        onInteractOutside={handleInteractOutside}
        onMouseDown={keepFocus}
      >
        {results.length > 0 ? (
          <ul
            id={listboxId}
            role='listbox'
            aria-multiselectable={multiple || undefined}
            aria-label={ariaLabelledby ? undefined : (ariaLabel ?? 'Options')}
            aria-labelledby={ariaLabelledby}
            className={cn('m-0 flex list-none flex-col p-0', multiple && 'gap-1')}
          >
            {results.map((option, index) => (
              <ComboboxOptionRow
                key={option.value}
                id={optionId(index)}
                option={option}
                selected={selected.includes(option.value)}
                active={index === activeIndex}
                multiple={multiple}
                onPick={pick}
              />
            ))}
          </ul>
        ) : (
          <div className='px-3 py-2 text-sm leading-5 text-neutral-700'>{emptyText}</div>
        )}
      </DropdownPanel>
    </PopoverPrimitive.Root>
  );
}

export type { TComboboxOption, TComboboxProps, TComboboxSize, TComboboxStatus };

export { Combobox, COMBOBOX_VARIANTS };
