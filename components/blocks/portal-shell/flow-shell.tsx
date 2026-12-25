'use client';

import { Check, CircleAlert, Clock, Info, Lock, X } from 'lucide-react';
import { ComponentProps, ReactNode, useEffect, useRef } from 'react';

import { PortalHeader } from '@/components/blocks/portal-shell/portal-header';
import { PageTitle } from '@/components/blocks/portal-shell/titles';
import { Body2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

type TFlowLayout = 'card' | 'column' | 'full';

type TFlowSize = 'm' | 'l';

/** UX4G caps the form box at 550px; `l` is for tables, uploads and side-by-side fields. */
const FLOW_WIDTHS: Record<TFlowSize, string> = { m: 'max-w-[34.375rem]', l: 'max-w-[50rem]' };

interface IFlowShellProps extends ComponentProps<'div'> {
  /** `card` raises the form, `column` puts `aside` beside it, `full` leaves it on the page. */
  layout?: TFlowLayout;
  size?: TFlowSize;
  /** Brand panel of the `column` layout. Hidden on small screens, so keep it supplementary. */
  aside?: ReactNode;
  header?: ReactNode;
  /** Line under the form, such as the department or a help link. */
  footer?: ReactNode;
}

/** One step of a citizen flow, in UX4G's card, column or full-screen layout. */
function FlowShell({
  className,
  layout = 'card',
  size = 'm',
  aside,
  header = <PortalHeader />,
  footer,
  children,
  ...props
}: IFlowShellProps) {
  const box = (
    <div
      className={cn(
        'my-auto flex w-full flex-col gap-6',
        FLOW_WIDTHS[size],
        layout === 'card' && 'bg-neutral-0 mobile:p-4 shadow-l2 rounded-xl p-6',
      )}
    >
      {children}
    </div>
  );
  const foot = footer && <div className='pt-8 text-center text-sm text-neutral-700'>{footer}</div>;

  return (
    <div
      className={cn(
        'flex min-h-dvh flex-col',
        layout === 'card' ? 'bg-neutral-50' : 'bg-neutral-0',
        className,
      )}
      {...props}
    >
      {header}
      <div className='flex flex-1'>
        {layout === 'column' && aside && (
          <aside className='bg-primary text-primary-foreground hidden w-1/2 flex-col justify-center p-12 lg:flex'>
            {aside}
          </aside>
        )}
        <main
          id='main'
          tabIndex={-1}
          className='mobile:px-4 mobile:py-6 flex min-w-0 flex-1 flex-col items-center px-6 py-8 outline-none'
        >
          {box}
          {foot}
        </main>
      </div>
    </div>
  );
}

type TFlowTone = 'success' | 'error' | 'warning' | 'info' | 'locked' | 'pending';

const TONE_STYLES: Record<TFlowTone, { ring: string; disc: string; Icon: typeof Check }> = {
  success: { ring: 'bg-success-100', disc: 'bg-success text-success-foreground', Icon: Check },
  error: { ring: 'bg-error-100', disc: 'bg-error text-error-foreground', Icon: X },
  warning: {
    ring: 'bg-warning-100',
    disc: 'bg-warning text-warning-foreground',
    Icon: CircleAlert,
  },
  info: { ring: 'bg-info-100', disc: 'bg-info text-info-foreground', Icon: Info },
  locked: { ring: 'bg-error-100', disc: 'bg-error text-error-foreground', Icon: Lock },
  pending: { ring: 'bg-primary-100', disc: 'bg-primary text-primary-foreground', Icon: Clock },
};

interface IFlowHeaderProps extends Omit<ComponentProps<'div'>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  /** Adds the 64px result badge and centres the text. */
  tone?: TFlowTone;
  /**
   * Moves focus to the heading when it appears, so a screen reader hears the new step. Set it
   * on every step after the first.
   */
  focusOnMount?: boolean;
}

/** Heading of a flow step (the page `h1`), with an optional result badge. */
function FlowHeader({
  className,
  title,
  description,
  tone,
  focusOnMount = false,
  ...props
}: IFlowHeaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const style = tone && TONE_STYLES[tone];

  useEffect(() => {
    if (focusOnMount) rootRef.current?.querySelector('h1')?.focus();
  }, [focusOnMount]);

  return (
    <div
      ref={rootRef}
      className={cn('flex flex-col gap-2', tone && 'items-center text-center', className)}
      {...props}
    >
      {style && (
        <div
          aria-hidden
          className={cn('mb-4 flex size-16 items-center justify-center rounded-full', style.ring)}
        >
          <div className={cn('flex size-10 items-center justify-center rounded-full', style.disc)}>
            <style.Icon className='size-6' />
          </div>
        </div>
      )}
      <PageTitle tabIndex={-1} className='outline-none'>
        {title}
      </PageTitle>
      {description && <Body2 className='text-neutral-700'>{description}</Body2>}
    </div>
  );
}

/** Buttons that end a step. Full width and stacked on small screens, primary first in the DOM. */
function FlowActions({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'mobile:flex-col mobile:items-stretch flex flex-row-reverse items-center justify-between gap-3 border-t border-neutral-100 pt-6',
        className,
      )}
      {...props}
    />
  );
}

export type { IFlowHeaderProps, IFlowShellProps, TFlowLayout, TFlowTone };
export { FlowActions, FlowHeader, FlowShell };
