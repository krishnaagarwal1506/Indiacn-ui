'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import { ComponentProps, ReactNode } from 'react';

import { CloseButton } from '@/components/ui/close-button';
import { Body1, Headline5 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 drawer: panel padding 0 1.5rem, gap 1rem, shadow 0 4px 12px
 * rgba(0,0,0,.15), slide 0.35s cubic-bezier(.4,0,.2,1). Left/right are
 * full-height, max 31.25rem wide; top/bottom are min(50vh, 31.25rem) tall.
 * Header: padding 0.75rem 0 and a 1px bottom border. Body: padding 1rem 0.
 * Footer: padding 1.25rem 0 and a 1px top border. Backdrop #00000080.
 */

type TDrawerSide = 'left' | 'right' | 'top' | 'bottom';

/** Drawer dialog root component. */
function Drawer(props: ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root {...props} />;
}

/** Drawer trigger button. */
function DrawerTrigger(props: ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger {...props} />;
}

/** Drawer close button. */
function DrawerClose(props: ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close {...props} />;
}

/** Semi-transparent backdrop overlay. */
function DrawerOverlay({ className, ...props }: ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      className={cn(
        'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50',
        className,
      )}
      {...props}
    />
  );
}

interface IDrawerContentProps extends ComponentProps<typeof DialogPrimitive.Content> {
  side?: TDrawerSide;
  bodyScroll?: boolean;
}

const DRAWER_SIDE_CLASSES: Record<TDrawerSide, string> = {
  left: 'inset-y-0 left-0 h-full w-full max-w-[31.25rem] data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left',
  right:
    'inset-y-0 right-0 h-full w-full max-w-[31.25rem] data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right',
  top: 'inset-x-0 top-0 w-full h-[min(50vh,31.25rem)] data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top',
  bottom:
    'inset-x-0 bottom-0 w-full h-[min(50vh,31.25rem)] data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom',
};

/**
 * Sliding panel for secondary content, navigation or actions.
 * Sides: left, right, top, bottom. bodyScroll=true allows page scroll while open.
 */
function DrawerContent({
  className,
  side = 'right',
  bodyScroll = false,
  children,
  ...props
}: IDrawerContentProps) {
  return (
    <DialogPrimitive.Portal>
      {!bodyScroll && <DrawerOverlay />}
      <DialogPrimitive.Content
        onInteractOutside={bodyScroll ? e => e.preventDefault() : undefined}
        className={cn(
          'bg-neutral-0 fixed z-50 flex flex-col gap-4 px-6 shadow-[0_4px_12px_rgba(0,0,0,0.15)] ease-[cubic-bezier(0.4,0,0.2,1)] focus-visible:outline-none',
          'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:duration-[350ms] data-[state=open]:duration-[350ms]',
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

/**
 * Drawer header. Put a `DrawerTitle` and optionally a `DrawerSubtitle` inside;
 * the close button is added on the right.
 */
function DrawerHeader({ className, children, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-start justify-between gap-4 border-b border-neutral-300 py-3',
        className,
      )}
      {...props}
    >
      <div className='group/drawer-title flex min-w-0 flex-col gap-1'>{children}</div>
      <DialogPrimitive.Close asChild>
        <CloseButton size='sm' />
      </DialogPrimitive.Close>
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

/** Drawer subtitle. UX4G: 16px / 24px secondary text, indented under an icon title. */
function DrawerSubtitle({
  className,
  children,
  ...props
}: ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description asChild {...props}>
      <Body1
        className={cn(
          'block text-neutral-700 group-has-[[data-drawer-icon]]/drawer-title:ml-[26px]',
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
  DrawerSubtitle,
  DrawerBody,
  DrawerFooter,
};
