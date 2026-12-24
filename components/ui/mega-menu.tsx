'use client';

/* eslint-disable eslint-frontend-rules/enforce-typography-components -- the raw spans are layout and icon boxes inside buttons and links, where a div is not allowed; all text uses the typography components */

import * as NavigationMenuPrimitive from '@radix-ui/react-navigation-menu';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cva, type VariantProps } from 'class-variance-authority';
import { ChevronDown } from 'lucide-react';
import { ComponentProps, createContext, ReactNode, useContext, useId } from 'react';

import { Body1, Body3, Label1 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 mega menu: elevated surface, 12px radius, shadow-l2 and a primary
 * top border. Columns sit 24px apart and are divided by a 1px neutral-200 rule; the grid
 * layout drops the rules and runs four across. The category list is 240px wide
 * with 8px 12px rows, primary-50 when hovered or selected. Items are 14px/22px
 * with 20px icons; the boxed icon is 40px, 8px radius, primary-100 with a
 * primary-300 border. A dropdown panel is 900px. Below 768px everything stacks,
 * and between 768px and 1024px the columns run two across.
 *
 * Departures from 3.4:
 * - 3.4 only styles the panel and opens the dropdown on hover. Here Radix
 *   Navigation Menu opens it on hover, click, Enter or Space, and closes it on
 *   Escape or when focus or the pointer leaves.
 * - Categories are a vertical tab list, so arrow keys move between them.
 * - Column titles label their list instead of being h3s, so a menu does not add
 *   headings to the outline of every page.
 * - The panel is capped at the viewport height and scrolls (WCAG 1.4.10).
 */

type TMegaMenuWidth = 'full' | 'dropdown';
type TMegaMenuLayout = 'default' | 'framed';

const LAYOUT_CONTEXT = createContext<TMegaMenuLayout>('default');

const ITEM_TEXT = 'text-sm leading-[1.375rem] tracking-normal';
const FOCUS = 'focus-visible:shadow-focus-ring focus-visible:outline-hidden';

const TRIGGER_CLASSES = cn(
  'group/mega-trigger inline-flex cursor-pointer items-center gap-1 rounded-[0.5rem] px-3 py-2 whitespace-nowrap text-neutral no-underline transition-colors hover:text-primary data-active:text-primary data-[state=open]:text-primary motion-reduce:transition-none',
  FOCUS,
);

interface IMegaMenuProps extends ComponentProps<typeof NavigationMenuPrimitive.Root> {
  /**
   * `full` spans the nearest positioned ancestor, so give your header
   * `relative`. `dropdown` is a 900px panel under the menu,
   * and spans that ancestor too below 1024px.
   */
  width?: TMegaMenuWidth;
  /** Which edge of the menu a `dropdown` panel lines up with. */
  align?: 'start' | 'end';
}

/** Site navigation whose items open large panels of links (UX4G 3.4 Mega Menu). */
function MegaMenu({
  className,
  width = 'full',
  align = 'start',
  children,
  ...props
}: IMegaMenuProps) {
  return (
    <NavigationMenuPrimitive.Root
      className={cn(width === 'dropdown' && 'w-fit lg:relative', className)}
      {...props}
    >
      {children}
      <div
        className={cn(
          'absolute top-full z-50',
          width === 'full' && 'inset-x-0',
          width === 'dropdown' && 'max-lg:inset-x-0 lg:w-[56.25rem] lg:max-w-[calc(100vw-2rem)]',
          width === 'dropdown' && (align === 'end' ? 'lg:right-0' : 'lg:left-0'),
        )}
      >
        <NavigationMenuPrimitive.Viewport className='data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-2 w-full duration-200 motion-reduce:data-[state]:animate-none' />
      </div>
    </NavigationMenuPrimitive.Root>
  );
}

/** The row of top-level items. */
function MegaMenuList({
  className,
  ...props
}: ComponentProps<typeof NavigationMenuPrimitive.List>) {
  return (
    <NavigationMenuPrimitive.List
      className={cn('flex flex-wrap items-center gap-1', className)}
      {...props}
    />
  );
}

/** One top-level item: a `MegaMenuTrigger` with its `MegaMenuContent`, or a `MegaMenuLink`. */
function MegaMenuItem(props: ComponentProps<typeof NavigationMenuPrimitive.Item>) {
  return <NavigationMenuPrimitive.Item {...props} />;
}

/** Button that opens the panel of its item. */
function MegaMenuTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof NavigationMenuPrimitive.Trigger>) {
  return (
    <NavigationMenuPrimitive.Trigger className={cn(TRIGGER_CLASSES, className)} {...props}>
      <Label1>{children}</Label1>
      <ChevronDown
        aria-hidden
        className='size-4 shrink-0 transition-transform duration-200 group-data-[state=open]/mega-trigger:rotate-180 motion-reduce:transition-none'
      />
    </NavigationMenuPrimitive.Trigger>
  );
}

/** Top-level link without a panel. `active` marks the current page. */
function MegaMenuLink({
  className,
  children,
  ...props
}: ComponentProps<typeof NavigationMenuPrimitive.Link>) {
  return (
    <NavigationMenuPrimitive.Link
      className={cn(TRIGGER_CLASSES, 'text-sm leading-5 font-medium tracking-[0.1px]', className)}
      {...props}
    >
      {children}
    </NavigationMenuPrimitive.Link>
  );
}

interface IMegaMenuContentProps extends ComponentProps<typeof NavigationMenuPrimitive.Content> {
  /** `framed` pads the panel and boxes each region (UX4G variants 5 and 6). */
  layout?: TMegaMenuLayout;
}

/** The panel. Its direct children sit side by side and stack on small screens. */
function MegaMenuContent({
  className,
  layout = 'default',
  children,
  ...props
}: IMegaMenuContentProps) {
  return (
    <NavigationMenuPrimitive.Content
      className={cn(
        'border-primary bg-neutral-0 shadow-l2 flex max-h-[calc(100dvh-6rem)] w-full overflow-y-auto rounded-[0.75rem] border-t-4 max-lg:flex-col',
        layout === 'framed' && 'gap-6 p-6 max-md:gap-4 max-md:p-4',
        className,
      )}
      {...props}
    >
      {/* Radix renders these children inside the Viewport, so the provider must wrap them here. */}
      <LAYOUT_CONTEXT.Provider value={layout}>{children}</LAYOUT_CONTEXT.Provider>
    </NavigationMenuPrimitive.Content>
  );
}

/** Splits a panel into a category list and the panel of the chosen category. */
function MegaMenuCategories({
  className,
  ...props
}: Omit<ComponentProps<typeof TabsPrimitive.Root>, 'orientation'>) {
  const layout = useContext(LAYOUT_CONTEXT);

  return (
    <TabsPrimitive.Root
      orientation='vertical'
      className={cn(
        'flex w-full max-md:flex-col',
        layout === 'framed' && 'gap-6 max-md:gap-4',
        className,
      )}
      {...props}
    />
  );
}

/** The list of categories. Name it with `aria-label`. */
function MegaMenuCategoryList({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
  const layout = useContext(LAYOUT_CONTEXT);

  return (
    <TabsPrimitive.List
      className={cn(
        'flex w-60 shrink-0 flex-col gap-2 py-6 max-md:w-full max-md:py-4',
        layout === 'framed'
          ? 'rounded-[0.75rem] border border-neutral-200'
          : 'max-md:border-b max-md:border-neutral-200',
        className,
      )}
      {...props}
    />
  );
}

/** One category. Its `value` matches a `MegaMenuCategoryPanel`. */
function MegaMenuCategory({ className, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        ITEM_TEXT,
        FOCUS,
        'text-neutral hover:bg-primary-50 hover:text-primary data-[state=active]:bg-primary-50 data-[state=active]:text-primary cursor-pointer px-3 py-2 text-left transition-colors data-[state=active]:font-semibold motion-reduce:transition-none',
        className,
      )}
      {...props}
    />
  );
}

/** Links of one category. */
function MegaMenuCategoryPanel({
  className,
  ...props
}: ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      className={cn('min-w-0 flex-1 rounded-[0.75rem]', FOCUS, className)}
      {...props}
    />
  );
}

interface IMegaMenuSectionProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** Heading text above the links. */
  title?: ReactNode;
  /** Supporting text under the title. */
  description?: ReactNode;
}

/** Main region of a panel. Boxed when the panel is `framed`, with an optional header. */
function MegaMenuSection({
  className,
  title,
  description,
  children,
  ...props
}: IMegaMenuSectionProps) {
  const layout = useContext(LAYOUT_CONTEXT);

  return (
    <div
      className={cn(
        'flex min-w-0 flex-[3] flex-col gap-6',
        layout === 'framed' && 'rounded-[0.75rem] border border-neutral-200 p-6 max-md:p-4',
        className,
      )}
      {...props}
    >
      {(title || description) && (
        <div className='flex flex-col gap-2 border-b border-neutral-200 pb-6'>
          {title && (
            <Body1 className='text-neutral leading-[1.375rem] font-bold tracking-normal'>
              {title}
            </Body1>
          )}
          {description && <Body3 className='tracking-normal text-neutral-700'>{description}</Body3>}
        </div>
      )}
      {children}
    </div>
  );
}

const MEGA_MENU_GROUPS_VARIANTS = cva('min-w-0 flex-1 max-md:flex max-md:flex-col', {
  variants: {
    columns: {
      2: 'md:grid-cols-1 lg:grid-cols-2',
      3: 'md:grid-cols-2 lg:grid-cols-3',
      4: 'md:grid-cols-2 lg:grid-cols-4',
    },
    divided: {
      true: 'gap-6 md:grid lg:[&>*:not(:last-child)]:border-r lg:[&>*:not(:last-child)]:pr-6 md:max-lg:[&>*:nth-child(odd):not(:last-child)]:border-r md:max-lg:[&>*:nth-child(odd):not(:last-child)]:pr-6',
      false: 'gap-6 md:grid',
    },
    padded: {
      true: 'p-6 max-md:p-4',
      false: '',
    },
  },
  defaultVariants: { columns: 3, divided: false },
});

interface IMegaMenuGroupsProps
  extends ComponentProps<'div'>,
    Omit<VariantProps<typeof MEGA_MENU_GROUPS_VARIANTS>, 'padded'> {}

/**
 * Lays `MegaMenuGroup`s out in columns.
 *
 * - `columns`: 2, 3 (default) or 4 from 1024px; fewer on tablets, stacked on phones
 * - `divided`: a vertical rule between columns (UX4G variants 1 and 2)
 */
function MegaMenuGroups({ className, columns, divided, ...props }: IMegaMenuGroupsProps) {
  const padded = useContext(LAYOUT_CONTEXT) === 'default';

  return (
    <div
      className={cn(
        MEGA_MENU_GROUPS_VARIANTS({ columns, divided, padded }),
        'border-neutral-200 [&>*]:border-neutral-200',
        className,
      )}
      {...props}
    />
  );
}

interface IMegaMenuGroupProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** Column title. It also names the list for assistive technology. */
  title?: ReactNode;
}

/** A titled list of `MegaMenuGroupItem`s. */
function MegaMenuGroup({ className, title, children, ...props }: IMegaMenuGroupProps) {
  const titleId = useId();

  return (
    <div
      className={cn(
        'max-md:border-b max-md:pb-4 max-md:last:border-b-0 max-md:last:pb-0',
        className,
      )}
      {...props}
    >
      {title && (
        <Body1
          id={titleId}
          className='text-neutral mb-4 px-3 leading-[1.375rem] font-bold tracking-normal'
        >
          {title}
        </Body1>
      )}
      <ul
        aria-labelledby={title ? titleId : undefined}
        className='m-0 flex list-none flex-col gap-2 p-0'
      >
        {children}
      </ul>
    </div>
  );
}

interface IMegaMenuGroupItemProps
  extends Omit<ComponentProps<typeof NavigationMenuPrimitive.Link>, 'asChild'> {
  /** Leading icon. */
  icon?: ReactNode;
  /** `boxed` puts the icon in a 40px tinted square and pads the row. */
  iconStyle?: 'plain' | 'boxed';
  /** Supporting text under the label. */
  description?: ReactNode;
  /** Trailing content beside the label, such as a small `Tag`. */
  tag?: ReactNode;
}

/** A link inside a panel. Following it closes the menu. `active` marks the current page. */
function MegaMenuGroupItem({
  className,
  icon,
  iconStyle = 'plain',
  description,
  tag,
  children,
  ...props
}: IMegaMenuGroupItemProps) {
  const boxed = iconStyle === 'boxed';

  return (
    <li>
      <NavigationMenuPrimitive.Link
        className={cn(
          'group/mega-item text-neutral flex items-start rounded-[0.5rem] no-underline transition-colors motion-reduce:transition-none',
          boxed ? 'gap-3 p-3' : 'gap-2 px-3 py-1',
          FOCUS,
          className,
        )}
        {...props}
      >
        {icon && (
          <span
            aria-hidden
            className={cn(
              'flex shrink-0 items-center justify-center [&_svg]:size-5',
              boxed
                ? 'border-primary-300 bg-primary-100 text-primary size-10 rounded-[0.5rem] border'
                : 'group-hover/mega-item:text-primary-hover mt-px text-neutral-700',
            )}
          >
            {icon}
          </span>
        )}
        <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
          <span className={cn('flex items-center gap-2', boxed && 'justify-between')}>
            <Label1
              className={cn(
                ITEM_TEXT,
                'group-hover/mega-item:text-primary-hover group-data-active/mega-item:text-primary font-normal group-data-active/mega-item:font-semibold',
              )}
            >
              {children}
            </Label1>
            {tag}
          </span>
          {description && (
            <Label1 className='text-xs leading-[1.125rem] font-normal tracking-normal text-neutral-600'>
              {description}
            </Label1>
          )}
        </span>
      </NavigationMenuPrimitive.Link>
    </li>
  );
}

/** Column of promotional cards at the end of a panel. */
function MegaMenuPromo({ className, ...props }: ComponentProps<'div'>) {
  const layout = useContext(LAYOUT_CONTEXT);

  return (
    <div
      className={cn(
        'flex min-w-[16.25rem] flex-[1.2] flex-col gap-6 max-lg:w-full max-md:min-w-0',
        layout === 'default' && 'p-6 max-md:p-4',
        className,
      )}
      {...props}
    />
  );
}

/** A linked promotional card. Put an `<img>` with alt text inside, or your own content. */
function MegaMenuPromoCard({
  className,
  ...props
}: ComponentProps<typeof NavigationMenuPrimitive.Link>) {
  return (
    <NavigationMenuPrimitive.Link
      className={cn(
        'relative block min-h-[8.75rem] flex-1 overflow-hidden rounded-[0.75rem] transition-transform hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 max-md:min-h-[7.5rem] [&>img]:size-full [&>img]:object-cover',
        FOCUS,
        className,
      )}
      {...props}
    />
  );
}

export type {
  IMegaMenuContentProps,
  IMegaMenuGroupItemProps,
  IMegaMenuGroupProps,
  IMegaMenuGroupsProps,
  IMegaMenuProps,
  IMegaMenuSectionProps,
  TMegaMenuLayout,
  TMegaMenuWidth,
};

export {
  MegaMenu,
  MegaMenuCategories,
  MegaMenuCategory,
  MegaMenuCategoryList,
  MegaMenuCategoryPanel,
  MegaMenuContent,
  MegaMenuGroup,
  MegaMenuGroupItem,
  MegaMenuGroups,
  MegaMenuItem,
  MegaMenuLink,
  MegaMenuList,
  MegaMenuPromo,
  MegaMenuPromoCard,
  MegaMenuSection,
  MegaMenuTrigger,
};
