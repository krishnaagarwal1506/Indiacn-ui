'use client';

/* eslint-disable eslint-frontend-rules/enforce-typography-components -- the raw span only hides an icon from assistive technology, inside a menu item */

import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { cva } from 'class-variance-authority';
import { Plus } from 'lucide-react';
import { ComponentProps, createContext, ReactNode, useContext, useMemo } from 'react';

import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 floating action menu: a 56px round trigger with a 28px icon and
 * shadow-l2 (l3 on hover); the icon turns 45 degrees while open. The items open
 * 6px above it. Joined items are 44px in one pill (2px padding, 4px gap),
 * spaced items are separate 44px circles 12px apart with shadow-l1, and
 * labelled items are 8px 16px pills with an 18px icon and 14px/18px medium
 * text, aligned to the trigger's right edge. Icons are 22px otherwise.
 *
 * Built on Radix Dropdown Menu for the menu role, arrow keys, typeahead, Escape
 * and focus return, which 3.4 leaves to its runtime. The menu flips below the
 * trigger when there is no room above.
 */

type TFloatingActionMenuVariant = 'joined' | 'spaced' | 'labelled';
type TFloatingActionMenuColor = 'primary' | 'light';

interface IFloatingActionMenuContext {
  variant: TFloatingActionMenuVariant;
  color: TFloatingActionMenuColor;
}

const FAM_CONTEXT = createContext<IFloatingActionMenuContext>({
  variant: 'joined',
  color: 'primary',
});

const FOCUS = 'focus-visible:shadow-focus-ring focus-visible:outline-hidden';

interface IFloatingActionMenuProps extends ComponentProps<typeof DropdownMenuPrimitive.Root> {
  /** `joined` (one pill of icons), `spaced` (separate circles) or `labelled` (icon and text). */
  variant?: TFloatingActionMenuVariant;
  /** Colour of the trigger and of labelled items. */
  color?: TFloatingActionMenuColor;
}

/** A floating button that opens a short menu of actions (UX4G 3.4 Floating Action Menu). */
function FloatingActionMenu({
  variant = 'joined',
  color = 'primary',
  modal = false,
  ...props
}: IFloatingActionMenuProps) {
  const context = useMemo(() => ({ variant, color }), [variant, color]);

  return (
    <FAM_CONTEXT.Provider value={context}>
      <DropdownMenuPrimitive.Root modal={modal} {...props} />
    </FAM_CONTEXT.Provider>
  );
}

const TRIGGER_VARIANTS = cva(
  'group/fam-trigger inline-flex size-14 shrink-0 cursor-pointer items-center justify-center rounded-full shadow-l2 transition-[background-color,box-shadow] duration-200 hover:shadow-l3 focus-visible:shadow-focus-ring focus-visible:outline-hidden disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none [&>svg]:size-7 [&>svg]:transition-transform [&>svg]:duration-300 data-[state=open]:[&>svg]:rotate-45 motion-reduce:[&>svg]:transition-none',
  {
    variants: {
      color: {
        primary: 'bg-primary text-primary-foreground hover:bg-primary-hover',
        light: 'border border-neutral-200 bg-neutral-0 text-primary hover:bg-neutral-100',
      },
    },
  },
);

/**
 * The round button. Needs an `aria-label` that says what the menu holds. To float
 * it, position it with `className`, for example `fixed right-6 bottom-6 z-40`.
 */
function FloatingActionMenuTrigger({
  className,
  children = <Plus aria-hidden />,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  const { color } = useContext(FAM_CONTEXT);

  return (
    <DropdownMenuPrimitive.Trigger
      className={cn(TRIGGER_VARIANTS({ color }), className)}
      {...props}
    >
      {children}
    </DropdownMenuPrimitive.Trigger>
  );
}

const CONTENT_VARIANTS = cva(
  'z-50 flex flex-col duration-300 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-90 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-90 data-[state=open]:slide-in-from-bottom-3 motion-reduce:data-[state]:animate-none focus-visible:outline-hidden',
  {
    variants: {
      variant: {
        joined:
          'items-center gap-1 rounded-full border border-neutral-200 bg-neutral-0 p-0.5 shadow-l2',
        spaced: 'items-center gap-3',
        labelled: 'items-end gap-3',
      },
    },
  },
);

/** The items, above the trigger. */
function FloatingActionMenuContent({
  className,
  side = 'top',
  sideOffset = 6,
  align,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  const { variant } = useContext(FAM_CONTEXT);

  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        side={side}
        sideOffset={sideOffset}
        align={align ?? (variant === 'labelled' ? 'end' : 'center')}
        className={cn(CONTENT_VARIANTS({ variant }), className)}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  );
}

const ITEM_VARIANTS = cva(
  'flex cursor-pointer items-center justify-center rounded-full transition-colors duration-200 select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 motion-reduce:transition-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        joined:
          'size-11 text-neutral data-[highlighted]:bg-neutral-100 data-[highlighted]:text-primary [&_svg]:size-[1.375rem]',
        spaced:
          'size-11 border border-neutral-200 bg-neutral-0 text-neutral shadow-l1 data-[highlighted]:bg-neutral-100 data-[highlighted]:text-primary data-[highlighted]:shadow-l2 [&_svg]:size-[1.375rem]',
        labelled:
          'gap-1 bg-neutral-0 px-4 py-2 text-sm leading-[1.125rem] font-medium whitespace-nowrap [&_svg]:size-[1.125rem]',
      },
      color: { primary: '', light: '' },
    },
    compoundVariants: [
      {
        variant: 'labelled',
        color: 'primary',
        className: 'text-primary shadow-l1 data-[highlighted]:bg-primary-100',
      },
      {
        variant: 'labelled',
        color: 'light',
        className:
          'border border-neutral-200 text-neutral data-[highlighted]:border-neutral-300 data-[highlighted]:bg-neutral-100',
      },
    ],
  },
);

interface IFloatingActionMenuItemProps
  extends Omit<ComponentProps<typeof DropdownMenuPrimitive.Item>, 'children' | 'asChild'> {
  /** The action's name: visible text when `labelled`, otherwise its accessible name and tooltip. */
  label: string;
  icon: ReactNode;
}

/** One action. Handle it with `onSelect`. */
function FloatingActionMenuItem({
  className,
  label,
  icon,
  ...props
}: IFloatingActionMenuItemProps) {
  const { variant, color } = useContext(FAM_CONTEXT);
  const labelled = variant === 'labelled';

  return (
    <DropdownMenuPrimitive.Item
      textValue={label}
      aria-label={labelled ? undefined : label}
      title={labelled ? undefined : label}
      className={cn(
        ITEM_VARIANTS({ variant, color }),
        FOCUS,
        // Keep the ring above the elevation of a highlighted spaced item.
        'data-[highlighted]:focus-visible:shadow-focus-ring',
        className,
      )}
      {...props}
    >
      <span aria-hidden className='contents'>
        {icon}
      </span>
      {labelled && label}
    </DropdownMenuPrimitive.Item>
  );
}

export type {
  IFloatingActionMenuItemProps,
  IFloatingActionMenuProps,
  TFloatingActionMenuColor,
  TFloatingActionMenuVariant,
};

export {
  FloatingActionMenu,
  FloatingActionMenuContent,
  FloatingActionMenuItem,
  FloatingActionMenuTrigger,
};
