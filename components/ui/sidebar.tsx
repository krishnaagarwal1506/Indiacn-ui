'use client';

/* eslint-disable eslint-frontend-rules/enforce-typography-components -- the raw spans are layout and icon boxes inside buttons and links, where a div is not allowed; all text uses the typography components */

import * as CollapsiblePrimitive from '@radix-ui/react-collapsible';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { Slot } from '@radix-ui/react-slot';
import { ChevronUp, EllipsisVertical, Menu, PanelLeftOpen } from 'lucide-react';
import {
  cloneElement,
  ComponentProps,
  createContext,
  isValidElement,
  ReactNode,
  useCallback,
  useContext,
  useId,
  useMemo,
  useState,
} from 'react';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dropdown, DropdownContent, DropdownTrigger } from '@/components/ui/dropdown';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Label1, Label2, Label3 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 sidebar: 288px wide with 16px padding on the elevated surface, or an
 * 80px icon rail on neutral-soft, with a 1px neutral-200 right border. Rows are
 * 8px 12px with 8px radius, 20px icons 8px from 14px/22px text, 4px apart;
 * hover and the current page are neutral-100, and the current page is semibold.
 * Rail buttons are 48px with 24px icons; the current one is neutral-200 with
 * primary text. Nested rows hang off a 1px neutral-500 rule under the parent's
 * icon. Section labels are 11px/14px bold capitals. The toggle is 32px, and on
 * the rail it is a circle over the right border, 24px from the top.
 *
 * Departures from 3.4:
 * - On the rail, a parent row opens its children in a 288px flyout over the page
 *   instead of a second column that pushes the page aside.
 * - Rail buttons have tooltips, and the current page is set with `aria-current`.
 * - Badges stay visible on the rail.
 */

interface ISidebarContext {
  collapsed: boolean;
  contentId: string;
  setCollapsed: (collapsed: boolean) => void;
}

const SIDEBAR_CONTEXT = createContext<ISidebarContext | null>(null);

/** Reads and sets the collapsed state. Must be used inside `<Sidebar>`. */
function useSidebar() {
  const context = useContext(SIDEBAR_CONTEXT);
  if (!context) throw new Error('Sidebar parts must be rendered inside <Sidebar>');
  return context;
}

const FOCUS = 'focus-visible:shadow-focus-ring focus-visible:outline-hidden';
const ROW_TEXT = 'min-w-0 truncate text-sm leading-[1.375rem] tracking-normal';

interface ISidebarProps extends ComponentProps<'aside'> {
  /** Shows the 80px icon rail. Leave unset to let the sidebar keep its own state. */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
}

/**
 * Side navigation for dashboards and service portals (UX4G 3.4 Sidebar).
 *
 * UX4G's two variants are two arrangements of the same parts. Organization:
 * `SidebarBrand` in the header, `SidebarUser` in the footer. Profile: the reverse.
 */
function Sidebar({
  className,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  children,
  ...props
}: ISidebarProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultCollapsed);
  const collapsed = collapsedProp ?? uncontrolled;
  const contentId = useId();

  const setCollapsed = useCallback(
    (next: boolean) => {
      setUncontrolled(next);
      onCollapsedChange?.(next);
    },
    [onCollapsedChange],
  );

  const context = useMemo(
    () => ({ collapsed, contentId, setCollapsed }),
    [collapsed, contentId, setCollapsed],
  );

  return (
    <SIDEBAR_CONTEXT.Provider value={context}>
      <TooltipProvider>
        <aside
          data-collapsed={collapsed ? '' : undefined}
          className={cn(
            'relative flex h-dvh shrink-0 flex-col gap-4 border-r border-neutral-200 py-4 transition-[width] duration-300 ease-out motion-reduce:transition-none',
            collapsed ? 'w-20 bg-neutral-100 px-2' : 'bg-neutral-0 w-72 px-4',
            className,
          )}
          {...props}
        >
          {children}
        </aside>
      </TooltipProvider>
    </SIDEBAR_CONTEXT.Provider>
  );
}

/** Top region, with a rule under it. */
function SidebarHeader({ className, ...props }: ComponentProps<'div'>) {
  const { collapsed } = useSidebar();

  return (
    <div
      className={cn(
        'flex shrink-0 items-center gap-2 border-b border-neutral-200 pb-4',
        collapsed && 'flex-col',
        className,
      )}
      {...props}
    />
  );
}

/** The scrolling navigation. Name it with `aria-label` if the page has several. */
function SidebarContent({
  className,
  'aria-label': ariaLabel = 'Sidebar',
  ...props
}: ComponentProps<'nav'>) {
  const { contentId } = useSidebar();

  return (
    <nav
      id={contentId}
      aria-label={ariaLabel}
      className={cn(
        // The negative margin leaves room for focus rings inside the scroll area.
        '-mx-1 flex min-h-0 flex-1 flex-col gap-4 overflow-x-hidden overflow-y-auto p-1',
        className,
      )}
      {...props}
    />
  );
}

/** Bottom region, with a rule above it. */
function SidebarFooter({ className, ...props }: ComponentProps<'div'>) {
  const { collapsed } = useSidebar();

  return (
    <div
      className={cn(
        'flex shrink-0 flex-col gap-3 border-t border-neutral-200 pt-4',
        collapsed && 'items-center',
        className,
      )}
      {...props}
    />
  );
}

/** Renders its children only while the sidebar is expanded, for example a search field. */
function SidebarExpanded({ children }: { children: ReactNode }) {
  return useSidebar().collapsed ? null : children;
}

interface ISidebarToggleProps extends Omit<ComponentProps<'button'>, 'children'> {
  collapseLabel?: string;
  expandLabel?: string;
}

/** Switches between the full sidebar and the icon rail. Place it in the row with the brand. */
function SidebarToggle({
  className,
  collapseLabel = 'Collapse sidebar',
  expandLabel = 'Expand sidebar',
  onClick,
  ...props
}: ISidebarToggleProps) {
  const { collapsed, contentId, setCollapsed } = useSidebar();
  const label = collapsed ? expandLabel : collapseLabel;

  const handleClick: ComponentProps<'button'>['onClick'] = event => {
    onClick?.(event);
    if (!event.defaultPrevented) setCollapsed(!collapsed);
  };

  return (
    <button
      type='button'
      aria-label={label}
      title={label}
      aria-controls={contentId}
      onClick={handleClick}
      className={cn(
        'inline-flex size-8 shrink-0 cursor-pointer items-center justify-center transition-colors motion-reduce:transition-none',
        collapsed
          ? 'hover:text-neutral absolute top-6 -right-4 z-10 rounded-full border border-neutral-200 bg-neutral-100 text-neutral-700 [&>svg]:size-[1.125rem]'
          : 'hover:text-neutral ml-auto rounded-[0.25rem] text-neutral-600 hover:bg-neutral-100 [&>svg]:size-6',
        FOCUS,
        className,
      )}
      {...props}
    >
      {collapsed ? <PanelLeftOpen aria-hidden /> : <Menu aria-hidden />}
    </button>
  );
}

interface ISidebarBrandProps extends Omit<ComponentProps<'div'>, 'title' | 'children'> {
  /** The emblem or logo, 40px tall. */
  logo: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
}

/** Department emblem and name. The rail shows the emblem and keeps the name for screen readers. */
function SidebarBrand({ className, logo, title, subtitle, ...props }: ISidebarBrandProps) {
  const { collapsed } = useSidebar();

  return (
    <div
      className={cn('flex min-w-0 items-center gap-2', !collapsed && 'flex-1', className)}
      {...props}
    >
      <span className='flex h-10 shrink-0 items-center [&>*]:max-h-10'>{logo}</span>
      <span className={cn(collapsed ? 'sr-only' : 'flex min-w-0 flex-col')}>
        <Label1 className={cn(ROW_TEXT, 'text-neutral font-semibold')}>{title}</Label1>{' '}
        {subtitle && (
          <Label2 className='truncate leading-[1.125rem] font-normal tracking-normal text-neutral-700'>
            {subtitle}
          </Label2>
        )}
      </span>
    </div>
  );
}

interface ISidebarUserProps extends Omit<ComponentProps<'div'>, 'children'> {
  name: string;
  /** One or two initials, or your own `Avatar`. */
  avatar: ReactNode;
  /** Role or department, under the name. */
  description?: ReactNode;
  /** Accessible name of the menu button. */
  menuLabel?: string;
  /** `DropdownItem`s. Adds a menu: a kebab beside the name, or the avatar itself on the rail. */
  children?: ReactNode;
}

/** The signed-in person, with an optional account menu. */
function SidebarUser({
  className,
  name,
  description,
  avatar,
  menuLabel = 'Account options',
  children,
  ...props
}: ISidebarUserProps) {
  const { collapsed } = useSidebar();
  const picture =
    typeof avatar === 'string' ? (
      <Avatar>
        <AvatarFallback>{avatar}</AvatarFallback>
      </Avatar>
    ) : (
      avatar
    );

  const menu = (trigger: ReactNode) => (
    <Dropdown trigger='overflow' size='s'>
      <DropdownTrigger asChild>{trigger}</DropdownTrigger>
      <DropdownContent align={collapsed ? 'start' : 'end'} className='min-w-48'>
        {children}
      </DropdownContent>
    </Dropdown>
  );

  if (collapsed) {
    return (
      <div className={cn('flex shrink-0 justify-center', className)} {...props}>
        {children ? (
          menu(
            <button
              type='button'
              aria-label={`${name}: ${menuLabel}`}
              title={name}
              className={cn('cursor-pointer rounded-full', FOCUS)}
            >
              <span aria-hidden>{picture}</span>
            </button>,
          )
        ) : (
          <>
            <span aria-hidden>{picture}</span>
            <Label1 className='sr-only'>{name}</Label1>
          </>
        )}
      </div>
    );
  }

  return (
    <div className={cn('flex min-w-0 flex-1 items-center gap-2', className)} {...props}>
      <span aria-hidden className='shrink-0'>
        {picture}
      </span>
      <span className='flex min-w-0 flex-1 flex-col'>
        <Label1 className={cn(ROW_TEXT, 'text-neutral font-semibold')}>{name}</Label1>
        {description && (
          <Label2 className='truncate leading-[1.125rem] font-normal tracking-normal text-neutral-700'>
            {description}
          </Label2>
        )}
      </span>
      {children &&
        menu(
          <button
            type='button'
            aria-label={menuLabel}
            className={cn(
              'text-neutral inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[0.25rem] hover:bg-neutral-100',
              FOCUS,
            )}
          >
            <EllipsisVertical aria-hidden className='size-5' />
          </button>,
        )}
    </div>
  );
}

interface ISidebarGroupProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** Section label. Hidden on the rail, where it still names the list. */
  label?: ReactNode;
}

/** A labelled list of `SidebarItem`s and `SidebarSub`s. */
function SidebarGroup({ className, label, children, ...props }: ISidebarGroupProps) {
  const { collapsed } = useSidebar();
  const labelId = useId();

  return (
    <div className={className} {...props}>
      {label && (
        <Label3
          id={labelId}
          className={cn(
            collapsed
              ? 'sr-only'
              : 'mb-2 block leading-[0.875rem] font-bold tracking-normal text-neutral-700 uppercase',
          )}
        >
          {label}
        </Label3>
      )}
      <ul
        aria-labelledby={label ? labelId : undefined}
        className={cn(
          'm-0 flex list-none flex-col p-0',
          collapsed ? 'items-center gap-3' : 'gap-1',
        )}
      >
        {children}
      </ul>
    </div>
  );
}

/** Row and rail-button styles shared by items and parents. */
function rowClasses(collapsed: boolean, active: boolean) {
  return cn(
    'flex cursor-pointer items-center rounded-[0.5rem] text-neutral no-underline transition-colors disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none [&_svg]:shrink-0',
    collapsed
      ? 'relative size-12 justify-center hover:bg-neutral-200 [&_svg]:size-6'
      : 'w-full gap-2 px-3 py-2 text-left hover:bg-neutral-100 [&_svg]:size-5',
    active && (collapsed ? 'bg-neutral-200 text-primary' : 'bg-neutral-100'),
    FOCUS,
  );
}

interface IRowContentProps {
  collapsed: boolean;
  active: boolean;
  children: ReactNode;
  icon?: ReactNode;
  badge?: ReactNode;
}

/** Icon, label and badge of a row. On the rail the label is for screen readers only. */
function RowContent({ collapsed, active, icon, badge, children }: IRowContentProps) {
  return (
    <>
      {icon && (
        <span aria-hidden className='contents'>
          {icon}
        </span>
      )}
      <Label1
        className={
          collapsed ? 'sr-only' : cn(ROW_TEXT, 'flex-1', active ? 'font-semibold' : 'font-normal')
        }
      >
        {children}
      </Label1>
      {badge && <span className={cn(collapsed && 'absolute top-1 right-1')}>{badge}</span>}
    </>
  );
}

interface ISidebarItemProps extends Omit<ComponentProps<'a'>, 'type'> {
  /** Leading icon. Every top-level item needs one, as the rail shows nothing else. */
  icon?: ReactNode;
  /** Marks the current page. */
  active?: boolean;
  /** Trailing content, such as a digit `Badge` with a `label`. */
  badge?: ReactNode;
  /** Renders onto the single child, for example a Next.js `Link`. */
  asChild?: boolean;
}

/**
 * One destination, inside a `SidebarGroup` or `SidebarSub`: a link with `href`, otherwise a
 * button for an action such as signing out.
 */
function SidebarItem({
  className,
  icon,
  active = false,
  badge,
  asChild,
  href,
  children,
  ...props
}: ISidebarItemProps) {
  const { collapsed } = useSidebar();
  const child = asChild && isValidElement<{ children?: ReactNode }>(children) ? children : null;
  const label = child ? child.props.children : children;
  const content = (
    <RowContent collapsed={collapsed} active={active} icon={icon} badge={badge}>
      {label}
    </RowContent>
  );
  const shared = {
    'aria-current': active ? ('page' as const) : undefined,
    className: cn(rowClasses(collapsed, active), className),
  };

  let row: ReactNode;
  if (child) {
    row = (
      <Slot {...shared} {...props}>
        {cloneElement(child, undefined, content)}
      </Slot>
    );
  } else if (href !== undefined) {
    row = (
      <a href={href} {...shared} {...props}>
        {content}
      </a>
    );
  } else {
    row = (
      <button type='button' {...shared} {...(props as ComponentProps<'button'>)}>
        {content}
      </button>
    );
  }

  return (
    <li className={cn(!collapsed && 'w-full')}>
      {collapsed ? (
        <Tooltip>
          {/* The row already has this name, so it is not described by the tooltip as well. */}
          <TooltipTrigger asChild aria-describedby={undefined}>
            {row}
          </TooltipTrigger>
          <TooltipContent placement='right-center'>{label}</TooltipContent>
        </Tooltip>
      ) : (
        row
      )}
    </li>
  );
}

interface ISidebarSubProps {
  /** Text of the parent row and title of the flyout. */
  label: string;
  /** `SidebarItem`s. */
  children: ReactNode;
  icon?: ReactNode;
  /** Set when one of the children is the current page. Highlights the parent on the rail. */
  active?: boolean;
  /** Whether the group starts open while the sidebar is expanded. */
  defaultOpen?: boolean;
  className?: string;
}

/** A parent row with nested items: it folds in place, and on the rail opens a flyout. */
function SidebarSub({
  label,
  icon,
  active = false,
  defaultOpen = false,
  children,
  className,
}: ISidebarSubProps) {
  const context = useSidebar();
  const { collapsed } = context;
  const [open, setOpen] = useState(defaultOpen);
  const [flyoutOpen, setFlyoutOpen] = useState(false);
  // Rows inside the flyout look and behave as in the full sidebar.
  const flyoutContext = useMemo(() => ({ ...context, collapsed: false }), [context]);

  if (collapsed) {
    return (
      <li>
        <PopoverPrimitive.Root open={flyoutOpen} onOpenChange={setFlyoutOpen}>
          <PopoverPrimitive.Trigger
            title={label}
            className={cn(rowClasses(true, active || flyoutOpen), className)}
          >
            <RowContent collapsed active={active} icon={icon}>
              {label}
            </RowContent>
          </PopoverPrimitive.Trigger>
          <PopoverPrimitive.Portal>
            <PopoverPrimitive.Content
              side='right'
              align='start'
              sideOffset={16}
              collisionPadding={16}
              aria-label={label}
              className='bg-neutral-0 shadow-l2 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-left-2 z-50 flex max-h-(--radix-popover-content-available-height) w-72 max-w-[calc(100vw-7rem)] flex-col gap-4 overflow-y-auto rounded-[0.75rem] border border-neutral-200 p-4 focus-visible:outline-hidden motion-reduce:data-[state]:animate-none'
            >
              <Label1 className={cn(ROW_TEXT, 'text-neutral shrink-0 font-semibold')}>
                {label}
              </Label1>
              <SIDEBAR_CONTEXT.Provider value={flyoutContext}>
                <ul className='m-0 flex list-none flex-col gap-1 p-0'>{children}</ul>
              </SIDEBAR_CONTEXT.Provider>
            </PopoverPrimitive.Content>
          </PopoverPrimitive.Portal>
        </PopoverPrimitive.Root>
      </li>
    );
  }

  return (
    <li className='w-full'>
      <CollapsiblePrimitive.Root open={open} onOpenChange={setOpen}>
        <CollapsiblePrimitive.Trigger
          className={cn('group/sidebar-sub', rowClasses(false, false), className)}
        >
          <RowContent collapsed={false} active={active} icon={icon}>
            {label}
          </RowContent>
          <ChevronUp
            aria-hidden
            className='transition-transform duration-300 group-data-[state=closed]/sidebar-sub:rotate-180 motion-reduce:transition-none'
          />
        </CollapsiblePrimitive.Trigger>
        <CollapsiblePrimitive.Content className='data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down -mr-1 overflow-hidden pr-1 motion-reduce:data-[state]:animate-none'>
          <ul className='my-0.5 ml-[1.375rem] flex list-none flex-col gap-1 border-l border-neutral-500 p-0 py-1 pl-2'>
            {children}
          </ul>
        </CollapsiblePrimitive.Content>
      </CollapsiblePrimitive.Root>
    </li>
  );
}

export type {
  ISidebarBrandProps,
  ISidebarGroupProps,
  ISidebarItemProps,
  ISidebarProps,
  ISidebarSubProps,
  ISidebarToggleProps,
  ISidebarUserProps,
};

export {
  Sidebar,
  SidebarBrand,
  SidebarContent,
  SidebarExpanded,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarSub,
  SidebarToggle,
  SidebarUser,
  useSidebar,
};
