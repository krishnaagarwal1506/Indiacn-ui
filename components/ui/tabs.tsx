'use client';

import * as TabsPrimitive from '@radix-ui/react-tabs';
import { EllipsisVertical } from 'lucide-react';
import {
  Children,
  ComponentProps,
  createContext,
  isValidElement,
  ReactElement,
  FocusEvent,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
} from 'react';

import { Dropdown, DropdownContent, DropdownItem, DropdownTrigger } from '@/components/ui/dropdown';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 tab (ux4g-tab). Styles underline and pill, sizes s, m, l, horizontal or vertical.
 * - Item: neutral-700 text (neutral-900 on hover, primary-600 when active), regular weight,
 *   no wrap; s 32px high with 8px side padding and 14/20 text, m 40px with 20px and 16/24,
 *   l 48px with 20px and 18/24; 8px between icon and label. Vertical items fill the list
 *   width and use 8, 16 and 20px side padding.
 * - Underline: 1px neutral-300 rule under the list; the active item has a 2px primary-600
 *   underline, a hovered one neutral-500. Vertical puts the rule and the 2px bar on the left.
 * - Pill: 8px between items, 8px radius; active is primary-100 with bold primary-600 text,
 *   hover is neutral-100.
 * - Disabled: 25% text at 40% opacity. Focus: 2px primary outline, 2px offset (a real
 *   outline, so forced-colors mode keeps it).
 * - Panel: 14/20 neutral-700 text, 16px vertical padding (vertical: 8px horizontal).
 * - More: an item with a trailing vertical ellipsis (neutral-500, primary-600 on hover or
 *   when active) that opens a menu of further tabs; the trigger is active while one of them
 *   is selected. It is a menu button placed right after the tablist (below it when
 *   vertical), so it is its own Tab stop and the tablist keeps only real tabs. While a
 *   menu tab is selected, More is named "More <tab>" and that tab's panel is labelled
 *   by the tab's text, since it has no trigger in the tablist to point at.
 */

type TTabsVariant = 'underline' | 'pill';
type TTabsSize = 's' | 'm' | 'l';
type TTabsOrientation = 'horizontal' | 'vertical';

/** Id of the hidden text that labels each More menu tab's panel, by tab value. */
type TMoreLabels = Record<string, string>;

interface ITabsContext {
  variant: TTabsVariant;
  size: TTabsSize;
  orientation: TTabsOrientation;
  value: string | undefined;
  setValue: (value: string) => void;
  moreLabels: TMoreLabels;
  registerMoreLabels: (labels: TMoreLabels | null) => void;
}

const NO_MORE_LABELS: TMoreLabels = {};

const TABS_CONTEXT = createContext<ITabsContext>({
  variant: 'underline',
  size: 'm',
  orientation: 'horizontal',
  value: undefined,
  setValue: () => undefined,
  moreLabels: NO_MORE_LABELS,
  registerMoreLabels: () => undefined,
});

interface ITabsProps extends ComponentProps<typeof TabsPrimitive.Root> {
  variant?: TTabsVariant;
  size?: TTabsSize;
  orientation?: TTabsOrientation;
}

/** Tabs root. Passes variant, size and orientation down to the list, triggers and more menu. */
function Tabs({
  className,
  variant = 'underline',
  size = 'm',
  orientation = 'horizontal',
  value,
  defaultValue,
  onValueChange,
  ...props
}: ITabsProps) {
  const [innerValue, setInnerValue] = useState(defaultValue);
  const [moreLabels, setMoreLabels] = useState<TMoreLabels>(NO_MORE_LABELS);
  const current = value ?? innerValue;
  const registerMoreLabels = useCallback(
    (labels: TMoreLabels | null) => setMoreLabels(labels ?? NO_MORE_LABELS),
    [],
  );

  const setValue = useCallback(
    (next: string) => {
      if (value === undefined) setInnerValue(next);
      onValueChange?.(next);
    },
    [value, onValueChange],
  );
  const context = useMemo(
    () => ({
      variant,
      size,
      orientation,
      value: current,
      setValue,
      moreLabels,
      registerMoreLabels,
    }),
    [variant, size, orientation, current, setValue, moreLabels, registerMoreLabels],
  );

  return (
    <TABS_CONTEXT.Provider value={context}>
      <TabsPrimitive.Root
        value={current}
        onValueChange={setValue}
        orientation={orientation}
        className={cn(
          'flex w-full flex-col',
          orientation === 'vertical' && 'w-auto flex-row items-start',
          className,
        )}
        {...props}
      />
    </TABS_CONTEXT.Provider>
  );
}

/** The `value` and text of each `TabsMoreItem` among the children of a `TabsMore`. */
function moreItems(children: ReactNode) {
  return Children.toArray(children).flatMap(child =>
    isValidElement<ITabsMoreItemProps>(child)
      ? [{ value: child.props.value, label: child.props.children }]
      : [],
  );
}

/**
 * Container for tab trigger buttons. A `TabsMore` child is rendered after the tablist, in
 * the same frame, so the underline rule runs under both.
 */
function TabsList({ className, children, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
  const { variant, orientation } = useContext(TABS_CONTEXT);
  const vertical = orientation === 'vertical';
  const nodes = Children.toArray(children);
  const isMore = (node: ReactNode) => isValidElement(node) && node.type === TabsMore;
  const more = nodes.filter(isMore);

  const layout = cn(
    'relative flex items-end',
    vertical && 'flex-col items-stretch',
    variant === 'pill' && 'gap-2',
  );
  const frame = cn(
    layout,
    variant === 'underline' &&
      (vertical ? 'border-l border-neutral-300' : 'border-b border-neutral-300'),
  );

  if (more.length === 0) {
    return (
      <TabsPrimitive.List className={cn(frame, className)} {...props}>
        {children}
      </TabsPrimitive.List>
    );
  }

  return (
    <div className={cn(frame, className)}>
      <TabsPrimitive.List className={layout} {...props}>
        {nodes.filter(node => !isMore(node))}
      </TabsPrimitive.List>
      {more}
    </div>
  );
}

const ITEM_BASE =
  'relative inline-flex shrink-0 cursor-pointer items-center font-normal tracking-normal whitespace-nowrap text-neutral-700 transition-[color,background-color,border-color] duration-200 ease-in-out motion-reduce:transition-none select-none outline-hidden hover:text-neutral focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary focus-visible:rounded-[0.125rem] disabled:pointer-events-none disabled:cursor-not-allowed disabled:text-neutral/25 disabled:opacity-40 data-[state=active]:text-primary-600 data-[active=true]:text-primary-600 data-[state=active]:hover:text-primary-600 data-[active=true]:hover:text-primary-600';

const ITEM_SIZES = {
  s: 'h-8 gap-2 px-2 text-sm leading-5',
  m: 'h-10 gap-2 px-5 text-base leading-6',
  l: 'h-12 gap-2 px-5 text-lg leading-6',
} as const;

const ITEM_VERTICAL_PADDING = {
  s: 'px-2',
  m: 'px-4',
  l: 'px-5',
} as const;

/** Classes of the variant, orientation and size of a tab item. Shared by triggers and More. */
function itemClasses(variant: TTabsVariant, size: TTabsSize, orientation: TTabsOrientation) {
  const vertical = orientation === 'vertical';

  return cn(
    ITEM_BASE,
    ITEM_SIZES[size],
    vertical && ['w-full justify-start', ITEM_VERTICAL_PADDING[size]],
    variant === 'underline' &&
      (vertical
        ? '-ml-px border-l-2 border-transparent hover:border-l-neutral-500 data-[state=active]:border-l-primary-600 data-[state=active]:hover:border-l-primary-600 data-[active=true]:border-l-primary-600 data-[active=true]:hover:border-l-primary-600'
        : '-mb-px border-b-2 border-transparent hover:border-b-neutral-500 data-[state=active]:border-b-primary-600 data-[state=active]:hover:border-b-primary-600 data-[active=true]:border-b-primary-600 data-[active=true]:hover:border-b-primary-600'),
    variant === 'pill' &&
      'rounded-[0.5rem] bg-transparent hover:bg-neutral-100 focus-visible:rounded-[0.5rem] data-[state=active]:bg-primary-100 data-[state=active]:font-bold data-[state=active]:hover:bg-primary-100 data-[active=true]:bg-primary-100 data-[active=true]:font-bold data-[active=true]:hover:bg-primary-100',
  );
}

/** Clickable tab trigger button. */
function TabsTrigger({
  className,
  onFocus,
  ...props
}: ComponentProps<typeof TabsPrimitive.Trigger>) {
  const { variant, size, orientation } = useContext(TABS_CONTEXT);

  // Radix selects a tab when it gets focus. Only arrow-key moves inside the tablist should
  // do that: focus arriving from outside (Tab or Shift+Tab, say from More while a menu tab
  // is selected) lands on the roving tab stop and must not change the selection. Clicks and
  // Enter/Space still select through Radix's own mouse and key handlers.
  const handleFocus = (event: FocusEvent<HTMLButtonElement>) => {
    onFocus?.(event);
    const list = event.currentTarget.closest('[role="tablist"]');
    const from = event.relatedTarget;
    const enteredList = !from || from === list || !list?.contains(from);
    if (enteredList) event.preventDefault();
  };

  return (
    <TabsPrimitive.Trigger
      className={cn(itemClasses(variant, size, orientation), className)}
      onFocus={handleFocus}
      {...props}
    />
  );
}

/** Content panel displayed when its associated tab is active. */
function TabsContent({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
  const { orientation, moreLabels } = useContext(TABS_CONTEXT);
  const moreLabel = moreLabels[props.value];
  // A More menu tab has no trigger for Radix's aria-labelledby to point at. Pass the prop
  // only then: an explicit undefined would wipe Radix's own label from the other panels.
  const labelProps = moreLabel ? { 'aria-labelledby': moreLabel } : {};

  return (
    <TabsPrimitive.Content
      {...labelProps}
      className={cn(
        'focus-visible:outline-primary py-4 text-sm leading-5 text-neutral-700 outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid',
        orientation === 'vertical' && 'flex-1 px-2 py-0',
        className,
      )}
      {...props}
    />
  );
}

const MORE_ICON_SIZES = {
  s: 'size-3.5',
  m: 'size-4',
  l: 'size-[1.125rem]',
} as const;

const MORE_ITEM_SIZES = {
  s: 'min-h-0 px-3 py-1 text-xs leading-4',
  m: '',
  l: 'min-h-0 px-5 py-3 text-base leading-6',
} as const;

interface ITabsMoreProps extends Omit<ComponentProps<'button'>, 'value'> {
  /** The `TabsMoreItem` elements the menu lists. */
  children: ReactElement<ITabsMoreItemProps> | ReactElement<ITabsMoreItemProps>[];
  /** Label of the trigger. Defaults to `More`. */
  label?: string;
}

interface ITabsMoreItemProps {
  /** Value of the `TabsContent` this item selects. */
  value: string;
  disabled?: boolean;
  className?: string;
  children?: ReactNode;
}

/**
 * Overflow tab. Looks like a tab with a trailing icon and opens a menu of further tabs;
 * choosing one selects its `TabsContent`. The trigger is active while one of them is.
 */
function TabsMore({ className, label = 'More', children, ...props }: ITabsMoreProps) {
  const { variant, size, orientation, value, registerMoreLabels } = useContext(TABS_CONTEXT);
  const baseId = useId();
  const items = moreItems(children);
  const selected = items.findIndex(item => item.value === value);
  const active = selected !== -1;
  const labelId = `${baseId}-label`;
  const itemLabelId = (index: number) => `${baseId}-item-${index}`;
  const valuesKey = items.map(item => item.value).join('\n');
  // 3.4 places the list 4px under the item's padding box; under a horizontal underline
  // item that is 2px under its 2px bottom border.
  const sideOffset = variant === 'underline' && orientation === 'horizontal' ? 2 : 4;

  useEffect(() => {
    const values = valuesKey ? valuesKey.split('\n') : [];
    registerMoreLabels(
      Object.fromEntries(values.map((entry, index) => [entry, `${baseId}-item-${index}`])),
    );
    return () => registerMoreLabels(null);
  }, [valuesKey, baseId, registerMoreLabels]);

  return (
    <>
      <Dropdown trigger='button' size={size}>
        <DropdownTrigger asChild>
          <button
            type='button'
            data-active={active}
            // While a menu tab is selected, More reads "More <tab>", so the selection is announced.
            aria-labelledby={active ? `${labelId} ${itemLabelId(selected)}` : undefined}
            // The menu trigger owns data-state (open or closed), so More is styled by data-active.
            className={cn('group/tabs-more', itemClasses(variant, size, orientation), className)}
            {...props}
          >
            {/* eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- inherits the tab item's type */}
            <span id={labelId}>{label}</span>
            <EllipsisVertical
              aria-hidden
              // Dark: 3.4 tertiary text is neutral-300 (#d9d9d9); the theme inverts the scale.
              className={cn(
                'group-hover/tabs-more:text-primary-600 dark:group-hover/tabs-more:text-primary-600 shrink-0 text-neutral-500 transition-colors duration-200 ease-in-out motion-reduce:transition-none dark:text-neutral-600',
                MORE_ICON_SIZES[size],
                active && 'text-primary-600 dark:text-primary-600',
              )}
            />
          </button>
        </DropdownTrigger>
        {/* 3.4 renders the More menu as a list: 12px vertical padding, square rows. */}
        <DropdownContent
          align='end'
          sideOffset={sideOffset}
          className='w-auto min-w-[8.75rem] py-3'
        >
          {children}
        </DropdownContent>
      </Dropdown>
      {/* Text of each menu tab, kept in the DOM for aria-labelledby while the menu is closed. */}
      {items.map((item, index) => (
        // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- hidden label text, never rendered
        <span key={item.value} id={itemLabelId(index)} hidden>
          {item.label}
        </span>
      ))}
    </>
  );
}

/** One entry of the `TabsMore` menu. */
function TabsMoreItem({ value, className, children, ...props }: ITabsMoreItemProps) {
  const { size, value: current, setValue } = useContext(TABS_CONTEXT);
  const selected = current === value;
  const handleSelect = () => setValue(value);

  return (
    <DropdownItem
      aria-current={selected ? 'true' : undefined}
      onSelect={handleSelect}
      className={cn(
        'rounded-none',
        MORE_ITEM_SIZES[size],
        selected && 'bg-neutral-300 dark:bg-neutral-200',
        className,
      )}
      {...props}
    >
      {children}
    </DropdownItem>
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent, TabsMore, TabsMoreItem };
