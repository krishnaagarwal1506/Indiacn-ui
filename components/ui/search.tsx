'use client';

import * as PopoverPrimitive from '@radix-ui/react-popover';
import { cva, type VariantProps } from 'class-variance-authority';
import { SearchIcon, X } from 'lucide-react';
import {
  ChangeEvent,
  ComponentProps,
  KeyboardEvent,
  ReactNode,
  Ref,
  useId,
  useRef,
  useState,
} from 'react';

import { DropdownMenu, DropdownOption, DropdownOptions } from '@/components/ui/dropdown';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 search: heights 32 / 40 / 48px (s, m, l), 12px left padding, a 4px gap, a 1px
 * neutral-200 border (neutral-300 on hover) at 8px radius, 14px text. Focus swaps the border
 * for a 2px primary outline. The leading icon is 16 / 18 / 20px. The actions group (spinner,
 * action buttons, clear) has a 4px gap and 12px right padding; its buttons are as big as their
 * 16 / 18 / 20px icon. The primary search button is 40px wide, flush with the right edge, with a
 * 16 / 18 / 24px icon. 3.4 has no disabled search, so a disabled field looks like a disabled
 * Input: a neutral-200 fill with text and icons at 25%.
 */
const SEARCH_VARIANTS = cva(
  'bg-neutral-0 flex w-full items-center gap-1 overflow-hidden rounded-[0.5rem] border border-neutral-200 pl-3 text-sm text-neutral-900 transition-[color,background-color,border-color] duration-150 hover:border-neutral-300 focus-within:border-neutral-0! focus-within:outline-2 focus-within:outline-primary-600 has-[input:disabled]:pointer-events-none has-[input:disabled]:bg-neutral-200 has-[input:disabled]:text-neutral/25 has-[input:disabled]:select-none dark:has-[input:disabled]:bg-neutral/25 has-[input:disabled]:[&_svg]:text-neutral/25 has-[input:disabled]:[&_[data-slot=search-btn]]:bg-transparent [&_svg]:shrink-0',
  {
    variants: {
      size: {
        s: 'h-8 [&_[data-slot=search-action]]:size-4 [&_[data-slot=search-btn]_svg]:size-4 [&_[data-slot=search-icon]]:size-4',
        m: 'h-10 [&_[data-slot=search-action]]:size-[1.125rem] [&_[data-slot=search-btn]_svg]:size-[1.125rem] [&_[data-slot=search-icon]]:size-[1.125rem]',
        l: 'h-12 [&_[data-slot=search-action]]:size-5 [&_[data-slot=search-btn]_svg]:size-6 [&_[data-slot=search-icon]]:size-5',
      },
    },
    defaultVariants: {
      size: 'm',
    },
  },
);

type TSearchSize = NonNullable<VariantProps<typeof SEARCH_VARIANTS>['size']>;

/** How typed text is matched against the label of each result. */
type TSearchFilter = 'contains' | 'starts-with' | 'starts-with-term' | 'none';

interface ISearchOption {
  value: string;
  label: string;
  /** Leading icon of the result row. */
  icon?: ReactNode;
  disabled?: boolean;
}

const NO_RESULTS = 'No results found';

/** Sets a React 19 ref prop, whether it is a callback or an object. */
function assignRef<T>(ref: Ref<T> | undefined, node: T | null) {
  if (typeof ref === 'function') ref(node);
  else if (ref) ref.current = node;
}

/** The Spinner size that sits in the field at each search size (3.4: xs, s, base). */
const SPINNER_SIZES = { s: 'xs', m: 's', l: 'm' } as const;

/** Escapes the RegExp special characters in `text`. */
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Whether `label` matches `query` (case-insensitive), as UX4G 3.4's filter does.
 * - `contains`: the query appears anywhere in the label.
 * - `starts-with`: the label starts with the query.
 * - `starts-with-term`: every word of the query starts some word of the label.
 * - `none`: no filtering, every option matches.
 */
function matchesSearch(label: string, query: string, filter: TSearchFilter): boolean {
  const text = label.toLowerCase();
  const needle = query.trim().toLowerCase();
  if (filter === 'none' || needle === '') return true;
  if (filter === 'starts-with') return text.startsWith(needle);
  if (filter === 'starts-with-term') {
    const words = text.split(/\s+/);
    return needle.split(/\s+/).every(term => words.some(word => word.startsWith(term)));
  }
  return text.includes(needle);
}

/**
 * The label with the matched parts in bold, as UX4G 3.4 marks them. `starts-with-term` marks
 * a term only at the start of the label or after whitespace, the same word split
 * `matchesSearch` uses (`\b` would miss words in Devanagari and other non-Latin scripts).
 */
function highlightMatch(label: string, query: string, filter: TSearchFilter): ReactNode {
  const needle = query.trim();
  if (filter === 'none' || needle === '') return label;
  const pattern =
    filter === 'starts-with'
      ? new RegExp(`^(${escapeRegExp(needle)})`, 'iu')
      : filter === 'starts-with-term'
        ? new RegExp(`(?<=^|\\s)(${needle.split(/\s+/).map(escapeRegExp).join('|')})`, 'giu')
        : new RegExp(`(${escapeRegExp(needle)})`, 'giu');
  // split() with a capture group puts the matches at the odd indexes.
  return label.split(pattern).map((part, index) =>
    index % 2 === 1 ? (
      <strong key={index} className='font-bold'>
        {part}
      </strong>
    ) : (
      part
    ),
  );
}

interface ISearchProps
  extends Omit<ComponentProps<'input'>, 'size' | 'onSelect'>,
    VariantProps<typeof SEARCH_VARIANTS> {
  /** Visible label above the field, tied to the input. */
  label?: ReactNode;
  /** Called when the clear button is pressed. Needed to clear a controlled `value`. */
  onClear?: () => void;
  /** Class for the bordered field. */
  containerClassName?: string;
  /** `SearchActionButton`s, shown after the spinner and before the clear button. */
  actions?: ReactNode;
  /** Content after the actions, flush with the right edge: a `SearchButton`. */
  trailing?: ReactNode;
  /** Shows a spinner at the start of the actions. */
  loading?: boolean;
  /** Results listed under the field while it has text. Leave out for a plain search field. */
  options?: ISearchOption[];
  /** How typed text filters `options`. `none` shows them all (for results you filter yourself). */
  filter?: TSearchFilter;
  /** Called with the chosen result. In uncontrolled use the field also takes the result's label. */
  onSelect?: (option: ISearchOption) => void;
  /** Whether the results list is open (controlled). It only shows while the field has text. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * Search field with an optional label, a leading icon, a loading spinner, action buttons, a
 * clear button, a trailing search button and an optional filtered results list.
 *
 * With `options` the input is a combobox: type to filter (matches in bold, "No results found"
 * when nothing matches), ArrowDown moves into the results, Enter picks one, Escape closes the
 * list. Use it controlled (`value`) or uncontrolled (`defaultValue`).
 */
function Search({
  className,
  containerClassName,
  size,
  label,
  onClear,
  actions,
  trailing,
  loading,
  options,
  filter = 'contains',
  onSelect,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  value,
  defaultValue,
  onChange,
  onKeyDown,
  disabled,
  id,
  ref,
  ...props
}: ISearchProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef(false);
  const baseId = useId();
  const inputId = id ?? `${baseId}-input`;
  const listboxId = `${baseId}-results`;
  const resolvedSize = size ?? 'm';

  const [internalValue, setInternalValue] = useState(() => String(defaultValue ?? ''));
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const controlled = value !== undefined;
  const text = controlled ? String(value) : internalValue;
  const hasText = text.trim() !== '';

  const results = (options ?? []).filter(option => matchesSearch(option.label, text, filter));
  const open = options !== undefined && hasText && !disabled && Boolean(openProp ?? internalOpen);
  const listOpen = open && results.length > 0;

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!controlled) setInternalValue(event.target.value);
    onChange?.(event);
    if (options && !open) setOpen(true);
  };

  const handleClear = () => {
    if (!controlled) setInternalValue('');
    onClear?.();
    inputRef.current?.focus();
  };

  const handleSelect = (next: string) => {
    const option = results.find(item => item.value === next);
    if (!option) return;
    if (!controlled) setInternalValue(option.label);
    onSelect?.(option);
    restoreFocus.current = true;
    setOpen(false);
  };

  const focusFirstResult = () =>
    document
      .getElementById(listboxId)
      ?.querySelector<HTMLElement>('[role="option"]:not([aria-disabled="true"])')
      ?.focus();

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !options || !hasText || results.length === 0) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (open) {
        focusFirstResult();
      } else {
        setOpen(true);
        // The list mounts on open, so wait a frame before moving into it.
        requestAnimationFrame(focusFirstResult);
      }
    }
  };

  /**
   * ArrowUp on the first result returns to the field. Tab and Shift+Tab leave the list from
   * the field: the list is portalled to the end of the page, so the browser's own Tab order
   * would jump past everything after the search. Tab lets the browser move on from the field;
   * Shift+Tab stops on it.
   */
  const handleListKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    if (event.key === 'Tab') {
      if (event.shiftKey) event.preventDefault();
      inputRef.current?.focus();
      setOpen(false);
      return;
    }
    if (event.key !== 'ArrowUp') return;
    const first = event.currentTarget.querySelector('[role="option"]:not([aria-disabled="true"])');
    if (document.activeElement === first) {
      event.preventDefault();
      inputRef.current?.focus();
    }
  };

  /** Keeps the internal ref (clear, Escape and ArrowUp refocus the input) and the caller's. */
  const setInputRef = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    assignRef(ref, node);
  };

  const handleOpenAutoFocus = (event: Event) => event.preventDefault();

  const handleCloseAutoFocus = (event: Event) => {
    event.preventDefault();
    if (restoreFocus.current) inputRef.current?.focus();
    restoreFocus.current = false;
  };

  const handleEscapeKeyDown = () => {
    restoreFocus.current = true;
  };

  /** Typing and clicking in the field itself must not dismiss the list. */
  const handleInteractOutside = (event: Event) => {
    if (event.target instanceof Node && fieldRef.current?.contains(event.target)) {
      event.preventDefault();
    }
  };

  const field = (
    <div
      ref={fieldRef}
      data-slot='search'
      className={cn(SEARCH_VARIANTS({ size, className: containerClassName }))}
    >
      <SearchIcon data-slot='search-icon' className='text-neutral-900' aria-hidden />
      <input
        ref={setInputRef}
        id={inputId}
        type='search'
        className={cn(
          'min-w-0 flex-1 self-stretch bg-transparent leading-[normal] outline-none placeholder:text-neutral-500',
          // Hide the browser's native "x" clear control on type=search inputs.
          // We render our own button so we don't want two of them.
          '[&::-ms-clear]:hidden [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none',
          className,
        )}
        value={text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        {...(options && {
          role: 'combobox',
          'aria-autocomplete': 'list' as const,
          'aria-haspopup': 'listbox' as const,
          'aria-expanded': listOpen,
          'aria-controls': listOpen ? listboxId : undefined,
        })}
        {...props}
      />
      <div data-slot='search-actions' className='flex shrink-0 items-center gap-1 pr-3'>
        {loading && (
          <Spinner variant='partial' size={SPINNER_SIZES[resolvedSize]} label='Searching...' />
        )}
        {actions}
        {hasText && !disabled && (!controlled || onClear) && (
          <SearchActionButton aria-label='Clear search' onClick={handleClear}>
            <X aria-hidden />
          </SearchActionButton>
        )}
      </div>
      {trailing}
    </div>
  );

  const withResults = options ? (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Anchor asChild>{field}</PopoverPrimitive.Anchor>
      <DropdownMenu
        sideOffset={4}
        className='py-3'
        onOpenAutoFocus={handleOpenAutoFocus}
        onCloseAutoFocus={handleCloseAutoFocus}
        onEscapeKeyDown={handleEscapeKeyDown}
        onInteractOutside={handleInteractOutside}
      >
        {results.length > 0 ? (
          <DropdownOptions
            id={listboxId}
            size={resolvedSize}
            aria-label='Search results'
            value=''
            onValueChange={handleSelect}
            onKeyDown={handleListKeyDown}
          >
            {results.map(option => (
              <DropdownOption
                key={option.value}
                value={option.value}
                icon={option.icon}
                disabled={option.disabled}
                className='rounded-none'
              >
                {highlightMatch(option.label, text, filter)}
              </DropdownOption>
            ))}
          </DropdownOptions>
        ) : (
          // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- 3.4's 16px "No results found" row has normal line height, which Body1 doesn't; a plain p avoids the typography dependency
          <p className='p-3 text-center text-base leading-[normal] text-neutral-900'>
            {NO_RESULTS}
          </p>
        )}
      </DropdownMenu>
    </PopoverPrimitive.Root>
  ) : (
    field
  );

  /*
   * A live region that is already in the page, so "No results found" is announced. The visible
   * row mounts inside a new portal with its text in place, which screen readers often skip.
   */
  const announcement = options && (
    // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- screen-reader-only status, never shown
    <span role='status' className='sr-only'>
      {open && results.length === 0 ? NO_RESULTS : ''}
    </span>
  );

  if (!label) {
    return (
      <>
        {withResults}
        {announcement}
      </>
    );
  }

  return (
    <div data-slot='search-container' className='flex w-full flex-col gap-1'>
      <label htmlFor={inputId} className='w-fit text-xs leading-4 font-medium text-neutral-900'>
        {label}
      </label>
      {withResults}
      {announcement}
    </div>
  );
}

/** Icon button in the actions of a `Search`, such as voice search. Needs an `aria-label`. */
function SearchActionButton({ className, type = 'button', ...props }: ComponentProps<'button'>) {
  return (
    <button
      type={type}
      data-slot='search-action'
      className={cn(
        'focus-visible:shadow-focus-ring flex shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-700 transition-colors hover:bg-neutral-100 focus-visible:outline-hidden [&>svg]:size-full',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The primary submit button of a `Search`: 40px wide, the full height of the field and flush
 * with its right edge. Pass it as `trailing`. Needs an `aria-label`. It is `type='submit'`, as
 * in 3.4, so it submits the search form it sits in.
 *
 * The field clips anything outside it, so the focus ring is drawn inside the button, in the
 * page colour, where it shows against the primary fill.
 */
function SearchButton({
  className,
  type = 'submit',
  children,
  ...props
}: ComponentProps<'button'>) {
  return (
    <button
      type={type}
      data-slot='search-btn'
      className={cn(
        'bg-primary-600 hover:bg-primary-hover focus-visible:outline-neutral-0 flex h-full w-10 shrink-0 cursor-pointer items-center justify-center text-white transition-colors focus-visible:outline-2 focus-visible:-outline-offset-4 dark:text-black',
        className,
      )}
      {...props}
    >
      {children ?? <SearchIcon aria-hidden />}
    </button>
  );
}

export type { ISearchOption, TSearchFilter, TSearchSize };

export { matchesSearch, Search, SearchActionButton, SearchButton, SEARCH_VARIANTS };
