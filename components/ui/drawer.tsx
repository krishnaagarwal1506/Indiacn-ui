'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import { ComponentProps, createContext, ReactNode, useContext } from 'react';

import { CloseButton } from '@/components/ui/close-button';
import { Body1, Headline5 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 drawer: panel padding 0 1.5rem, gap 1rem, shadow 0 4px 12px
 * rgba(0,0,0,.15) (drawer-only, not one of the l1–l3 elevation levels), slide
 * 0.35s cubic-bezier(.4,0,.2,1). Left/right are full-height, max 31.25rem wide,
 * and below 768px leave a 3.125rem strip of backdrop; top/bottom are
 * min(50vh, 31.25rem) tall. Header: padding 0.75rem 0 and a 1px bottom border.
 * Body: padding 1rem 0. Footer: padding 1.25rem 0 and a 1px top border.
 * Backdrop #00000080, opacity .3s. Reduced motion turns both animations off.
 */

type TDrawerSide = 'left' | 'right' | 'top' | 'bottom';

/** Whether the root is modal; DrawerContent reads it to pick its outside-click behaviour. */
const DRAWER_MODAL_CONTEXT = createContext(true);

/**
 * Drawer dialog root component. `modal={false}` keeps the page usable while the
 * drawer is open: no backdrop, no scroll lock, no focus trap, and the rest of the
 * page stays clickable and reachable by keyboard.
 */
function Drawer({ modal = true, ...props }: ComponentProps<typeof DialogPrimitive.Root>) {
  return (
    <DRAWER_MODAL_CONTEXT.Provider value={modal}>
      <DialogPrimitive.Root modal={modal} {...props} />
    </DRAWER_MODAL_CONTEXT.Provider>
  );
}

/** Drawer trigger button. */
function DrawerTrigger(props: ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger {...props} />;
}

/** Drawer close button. */
function DrawerClose(props: ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close {...props} />;
}

/** Semi-transparent backdrop overlay. Radix renders it only for a modal drawer. */
function DrawerOverlay({ className, ...props }: ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      className={cn(
        'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50 duration-300 motion-reduce:data-[state]:animate-none',
        className,
      )}
      {...props}
    />
  );
}

interface IDrawerContentProps extends ComponentProps<typeof DialogPrimitive.Content> {
  side?: TDrawerSide;
}

const DRAWER_SIDE_CLASSES: Record<TDrawerSide, string> = {
  left: 'inset-y-0 left-0 h-full w-full max-w-[31.25rem] max-md:max-w-[calc(100vw-3.125rem)] data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left',
  right:
    'inset-y-0 right-0 h-full w-full max-w-[31.25rem] max-md:max-w-[calc(100vw-3.125rem)] data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right',
  top: 'inset-x-0 top-0 w-full h-[min(50vh,31.25rem)] data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top',
  bottom:
    'inset-x-0 bottom-0 w-full h-[min(50vh,31.25rem)] data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom',
};

/**
 * Sliding panel for secondary content, navigation or actions.
 * Sides: left, right, top, bottom. In a non-modal drawer (`<Drawer modal={false}>`)
 * clicks on the page don't close it; Escape and the close buttons do. Closing it
 * while focus is on the page leaves focus there.
 */
function DrawerContent({
  className,
  side = 'right',
  children,
  onInteractOutside,
  onCloseAutoFocus,
  ...props
}: IDrawerContentProps) {
  const modal = useContext(DRAWER_MODAL_CONTEXT);

  const handleInteractOutside: IDrawerContentProps['onInteractOutside'] = event => {
    onInteractOutside?.(event);
    if (!modal) event.preventDefault();
  };

  // Radix sends focus back to the trigger on close. In a non-modal drawer the
  // user may have moved on to the page (say, typing in a field when they press
  // Escape), so leave focus where it is. Focus that was inside the drawer has
  // fallen to <body> by now, and still goes back to the trigger.
  const handleCloseAutoFocus: IDrawerContentProps['onCloseAutoFocus'] = event => {
    onCloseAutoFocus?.(event);
    const active = document.activeElement;
    if (!modal && active && active !== document.body) event.preventDefault();
  };

  return (
    <DialogPrimitive.Portal>
      <DrawerOverlay />
      <DialogPrimitive.Content
        onInteractOutside={handleInteractOutside}
        onCloseAutoFocus={handleCloseAutoFocus}
        className={cn(
          'bg-neutral-0 fixed z-50 flex flex-col gap-4 px-6 shadow-[0_4px_12px_rgba(0,0,0,0.15)] ease-[cubic-bezier(0.4,0,0.2,1)] focus-visible:outline-hidden',
          'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:duration-[350ms] data-[state=open]:duration-[350ms] motion-reduce:data-[state]:animate-none',
          DRAWER_SIDE_CLASSES[side],
          className,
        )}
        {...props}
      >
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

interface IDrawerHeaderProps extends ComponentProps<'div'> {
  /** Accessible name of the header close button. Say what closes. */
  closeLabel?: string;
  /** Render the header close button. Default true. */
  showClose?: boolean;
}

/**
 * Drawer header. Put a `DrawerTitle` and optionally a `DrawerDescription` inside;
 * the close button is added on the right unless `showClose` is false.
 */
function DrawerHeader({
  className,
  children,
  closeLabel = 'Close drawer',
  showClose = true,
  ...props
}: IDrawerHeaderProps) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-start justify-between gap-4 border-b border-neutral-300 py-3',
        className,
      )}
      {...props}
    >
      <div className='group/drawer-title flex min-w-0 flex-col gap-1'>{children}</div>
      {showClose && (
        <DialogPrimitive.Close asChild>
          <CloseButton size='sm' label={closeLabel} />
        </DialogPrimitive.Close>
      )}
    </div>
  );
}

interface IDrawerTitleProps extends ComponentProps<typeof DialogPrimitive.Title> {
  /** Optional 24px icon shown before the title. */
  icon?: ReactNode;
}

/** Drawer title. UX4G: 20px / 24px semibold, optional leading icon. */
function DrawerTitle({ className, children, icon, ...props }: IDrawerTitleProps) {
  const title = (
    <DialogPrimitive.Title asChild {...props}>
      <Headline5 className={cn('text-neutral m-0', className)}>{children}</Headline5>
    </DialogPrimitive.Title>
  );

  if (!icon) return title;

  return (
    <div className='flex items-center gap-2'>
      <div
        data-drawer-icon=''
        aria-hidden
        className='text-neutral inline-flex shrink-0 items-center justify-center [&>svg]:size-6'
      >
        {icon}
      </div>
      {title}
    </div>
  );
}

/**
 * Drawer description (UX4G's drawer subtitle): 16px / 24px secondary text under
 * the title, lined up with the title text when the title has an icon. It is the
 * dialog's accessible description.
 */
function DrawerDescription({
  className,
  children,
  ...props
}: ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description asChild {...props}>
      <Body1
        className={cn(
          'block tracking-normal text-neutral-700 group-has-[[data-drawer-icon]]/drawer-title:ml-8',
          className,
        )}
      >
        {children}
      </Body1>
    </DialogPrimitive.Description>
  );
}

/** Drawer body. UX4G: padding 1rem 0, 14px / 20px secondary text, scrolls on overflow. */
function DrawerBody({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'flex-1 overflow-y-auto py-4 text-[0.875rem] leading-5 text-neutral-700',
        className,
      )}
      {...props}
    />
  );
}

/** Drawer footer. UX4G: padding 1.25rem 0, 1px top border, actions with 0.75rem gap. */
function DrawerFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn('flex shrink-0 items-center gap-3 border-t border-neutral-300 py-5', className)}
      {...props}
    />
  );
}

export {
  Drawer,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerBody,
  DrawerFooter,
};
