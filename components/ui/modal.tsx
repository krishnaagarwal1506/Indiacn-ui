'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { ComponentProps, ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { CloseButton } from '@/components/ui/close-button';
import { Body2, Body3, Headline5, Headline6 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 modal: box radius 0.75rem, 1px neutral-200 border, shadow
 * 0 8px 16px rgba(0,0,0,.16) + 0 4px 8px rgba(0,0,0,.08), width 22.5rem (s),
 * 31.25rem (m) or 50rem (l) capped at 90%. Header: padding 1rem and a 1px
 * bottom border. Body: padding 0.75rem 1.25rem. Footer: padding 1.25rem, a
 * 1px top border and 0.5rem gap. Backdrops: 25% #00000040, 50% #00000080,
 * 75% #000000bf, or an 8px blur with no tint. Header image: 15rem tall, with
 * a 24px tonal primary pill close button 12px from the top right. The box
 * has a 20px top margin inside its centred flex container, so it sits 10px
 * below the true centre. Close button: 24px, 2px radius, 50% opacity, 20px
 * glyph; hover neutral-subtle at full opacity. Title icon: 20px in a 24px row,
 * 8px from the title; the subtitle lines up with the title. Danger: red-300
 * border (red-700 in dark) and a red-600 icon. Animation: translate(0,-50px)
 * -> none, 0.3s ease-out; reduced motion turns it and the backdrop fade off.
 *
 * Beyond 3.4: the box is capped at the viewport height and the body scrolls,
 * so a long modal stays reachable on a phone or at 400% zoom (WCAG 1.4.10).
 */

type TModalSize = 's' | 'm' | 'l';
type TModalBackdrop = '25' | '50' | '75' | 'blur';
type TModalStatus = 'default' | 'error';

/** Modal dialog root component. */
function Modal(props: ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root {...props} />;
}

/** Modal trigger button. */
function ModalTrigger(props: ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger {...props} />;
}

/** Modal close button. */
function ModalClose(props: ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close {...props} />;
}

/** Modal portal container. */
function ModalPortal(props: ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal {...props} />;
}

const MODAL_BACKDROP_CLASSES: Record<TModalBackdrop, string> = {
  '25': 'bg-[#00000040]',
  '50': 'bg-[#00000080]',
  '75': 'bg-[#000000bf]',
  blur: 'backdrop-blur-[8px]',
};

interface IModalOverlayProps extends ComponentProps<typeof DialogPrimitive.Overlay> {
  /** Backdrop: 25, 50 or 75 percent black, or a blur with no tint. */
  backdrop?: TModalBackdrop;
}

/** Backdrop overlay for modals. Defaults to the 3.4 50% backdrop. */
function ModalOverlay({ className, backdrop = '50', ...props }: IModalOverlayProps) {
  return (
    <DialogPrimitive.Overlay
      className={cn(
        'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 duration-300 motion-reduce:data-[state]:animate-none',
        MODAL_BACKDROP_CLASSES[backdrop],
        className,
      )}
      {...props}
    />
  );
}

interface IModalContentProps extends ComponentProps<typeof DialogPrimitive.Content> {
  /** Width: s = 360px, m = 500px, l = 800px (all capped at 90% of the viewport). */
  size?: TModalSize;
  /** Backdrop behind the modal: 25, 50 or 75 percent black, or blur. */
  backdrop?: TModalBackdrop;
  /** Centre the header text, body text and footer actions. */
  centered?: boolean;
  /** `error` gives the modal a danger border and tints a title icon. */
  status?: TModalStatus;
  /**
   * @deprecated Every modal now caps its height at the viewport and scrolls its
   * body, keeping the header and footer in view. The prop has no effect.
   */
  scrollable?: boolean;
}

const MODAL_SIZE_CLASSES: Record<TModalSize, string> = {
  s: 'w-[22.5rem] max-w-[90%]',
  m: 'w-[31.25rem] max-w-[90%]',
  l: 'w-[50rem] max-w-[90%]',
};

/**
 * Main modal content container.
 * Matches the UX4G 3.4 Modal specification: sizes s, m, l; backdrops 25, 50,
 * 75 and blur; centred content and a danger (error) border.
 */
function ModalContent({
  className,
  size = 'm',
  backdrop = '50',
  centered = false,
  status = 'default',
  // Kept out of the DOM; see the deprecation note.
  scrollable: _scrollable,
  children,
  ...props
}: IModalContentProps) {
  return (
    <ModalPortal>
      <ModalOverlay backdrop={backdrop} />
      <DialogPrimitive.Content
        data-slot='modal-content'
        data-centered={centered ? '' : undefined}
        data-status={status}
        className={cn(
          'group/modal bg-neutral-0 shadow-l3 fixed top-[calc(50%+0.625rem)] left-1/2 z-50 flex max-h-[calc(100dvh-3.5rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[0.75rem] border duration-300 ease-out focus-visible:outline-hidden',
          status === 'error' ? 'border-error-border' : 'border-neutral-200',
          'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:slide-out-to-top-[50px] data-[state=open]:slide-in-from-top-[50px] motion-reduce:data-[state]:animate-none',
          MODAL_SIZE_CLASSES[size],
          className,
        )}
        {...props}
      >
        {children}
      </DialogPrimitive.Content>
    </ModalPortal>
  );
}

interface IModalImageProps extends ComponentProps<'img'> {
  /** Accessible name of the image's close button. Say what closes. */
  closeLabel?: string;
}

/**
 * Modal header image. UX4G: full width, 15rem tall, covers the box, with a
 * 24px tonal pill close button 12px from its top-right corner. Place it first
 * inside `ModalContent`; the header then drops its own close button.
 */
function ModalImage({
  className,
  alt = '',
  closeLabel = 'Close dialog',
  ...props
}: IModalImageProps) {
  return (
    <div data-modal-image='' className='relative shrink-0'>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt={alt} className={cn('block h-60 w-full object-cover', className)} {...props} />
      <DialogPrimitive.Close asChild>
        <Button
          iconButton
          pill
          size='xs'
          variant='tonal'
          aria-label={closeLabel}
          className='absolute top-3 right-3'
        >
          <X aria-hidden />
        </Button>
      </DialogPrimitive.Close>
    </div>
  );
}

interface IModalHeaderProps extends ComponentProps<'div'> {
  /** Content shown before the close button, such as a `ModalSubHeading`. */
  action?: ReactNode;
  /** Accessible name of the close button. Say what closes. */
  closeLabel?: string;
  /** Render the close button. Default `true`. */
  showClose?: boolean;
}

/**
 * Modal header. Put a `ModalTitle` and optionally a `ModalDescription` inside;
 * the close button is added on the right unless `showClose` is false. UX4G:
 * padding 1rem, 1px bottom border.
 */
function ModalHeader({
  className,
  children,
  action,
  closeLabel = 'Close dialog',
  showClose = true,
  ...props
}: IModalHeaderProps) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-between gap-1 border-b border-neutral-200 p-4',
        'group-data-[centered]/modal:items-start',
        className,
      )}
      {...props}
    >
      <div className='group/modal-title flex min-w-0 flex-1 flex-col gap-1 group-data-[centered]/modal:items-center group-data-[centered]/modal:text-center'>
        {children}
      </div>
      <div className='flex shrink-0 items-center gap-1'>
        {action}
        {showClose && (
          <DialogPrimitive.Close asChild>
            <CloseButton
              size='sm'
              label={closeLabel}
              className='focus-visible:shadow-focus-ring hover:bg-neutral-subtle active:bg-neutral-subtle size-6 rounded-[2px] text-neutral-900 opacity-50 transition-[background-color,opacity,box-shadow] duration-300 group-has-[[data-modal-image]]/modal:hidden hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-hidden motion-reduce:transition-none [&>svg]:size-5'
            />
          </DialogPrimitive.Close>
        )}
      </div>
    </div>
  );
}

/** Small label beside the close button. UX4G: 12px / 16px secondary text. */
function ModalSubHeading({ className, ...props }: ComponentProps<typeof Body3>) {
  return <Body3 className={cn('tracking-normal text-neutral-700', className)} {...props} />;
}

interface IModalTitleProps extends ComponentProps<typeof DialogPrimitive.Title> {
  /** Optional 20px icon shown before the title (above it when centred). */
  icon?: ReactNode;
}

/** Modal title. UX4G: 20px / 24px semibold, optional leading icon. */
function ModalTitle({ className, children, icon, ...props }: IModalTitleProps) {
  const title = (
    <DialogPrimitive.Title asChild {...props}>
      <Headline5 className={cn('text-neutral m-0', className)}>{children}</Headline5>
    </DialogPrimitive.Title>
  );

  if (!icon) return title;

  return (
    <div className='flex items-start gap-2 group-data-[centered]/modal:flex-col group-data-[centered]/modal:items-center'>
      <div
        data-modal-icon=''
        aria-hidden
        className='group-data-[status=error]/modal:text-error-icon inline-flex h-6 shrink-0 items-center justify-center text-neutral-900 [&>svg]:size-5'
      >
        {icon}
      </div>
      {title}
    </div>
  );
}

/**
 * Accessible description text for a modal. UX4G: 14px / 20px secondary text.
 * In a header it lines up with the title, past the title icon.
 */
function ModalDescription({
  className,
  children,
  ...props
}: ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description asChild {...props}>
      <Body2
        className={cn(
          'block tracking-normal text-neutral-700',
          'group-not-data-[centered]/modal:group-has-[[data-modal-icon]]/modal-title:pl-7',
          className,
        )}
      >
        {children}
      </Body2>
    </DialogPrimitive.Description>
  );
}

interface IModalBodyProps extends ComponentProps<'div'> {
  /** @deprecated The body always scrolls when the modal is taller than the viewport. */
  scrollable?: boolean;
}

/**
 * Modal body. UX4G: padding 0.75rem 1.25rem, 14px / 20px secondary text. It
 * scrolls when the content is taller than the viewport allows, while the
 * header and footer stay in view.
 */
function ModalBody({
  className,
  // Kept out of the DOM; see the deprecation note.
  scrollable: _scrollable,
  ...props
}: IModalBodyProps) {
  return (
    <div
      className={cn(
        'min-h-0 flex-1 overflow-y-auto px-5 py-3 text-[0.875rem] leading-5 text-neutral-700 group-data-[centered]/modal:text-center',
        className,
      )}
      {...props}
    />
  );
}

/** Heading inside a modal body. UX4G: 16px / 20px semibold secondary text, 0.5rem below. */
function ModalBodyTitle({ className, ...props }: ComponentProps<typeof Headline6>) {
  return <Headline6 className={cn('pb-2 text-neutral-700', className)} {...props} />;
}

/**
 * Modal footer. UX4G: padding 1.25rem, 1px top border, flex-end, gap 0.5rem.
 */
function ModalFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-neutral-200 p-5 group-data-[centered]/modal:justify-center',
        className,
      )}
      {...props}
    />
  );
}

export {
  Modal,
  ModalTrigger,
  ModalClose,
  ModalContent,
  ModalImage,
  ModalHeader,
  ModalSubHeading,
  ModalTitle,
  ModalDescription,
  ModalBody,
  ModalBodyTitle,
  ModalFooter,
};
