'use client';

import { cva } from 'class-variance-authority';
import { CircleCheck, CircleX, Info, TriangleAlert, X } from 'lucide-react';
import {
  ComponentProps,
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

import { Label3 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 alerts. Three types share one status model (info, success, warning, error):
 * - system: a full-width page banner. Soft status fill, min-height 48px, 12px 32px padding,
 *   16px gap, a 20px status icon. Layouts: default, center, wide (8.33% left inset) and narrow
 *   (25% inline inset). Under 768px it wraps: content on top, actions below, close top right.
 * - context: a card. Elevated fill, 8px radius, 24px 16px padding, 8px gaps, the l3 shadow, a
 *   24px status icon, and up to five rows: icon + title + actions + close, message, progress,
 *   footer. 35rem wide (full width from 768 to 1024px), max 50rem. Under 768px the actions drop
 *   below the title.
 * - toast: the context card inside a fixed stack (top right, 24px inset, 16px gap, 31.25rem).
 * Title is 16/20 bold, message 14/22 regular (16/24 on a card), link 16/20 medium in primary.
 * The status colour (-600 on the -100 soft fill) only tints the icon; text is neutral.
 */
const ALERT_VARIANTS = cva('group/alert relative box-border', {
  variants: {
    type: {
      system: 'flex min-h-12 w-full items-center gap-4 px-8 py-3',
      context:
        'grid w-[min(35rem,100%)] max-w-[50rem] min-w-[min(17.5rem,100%)] grid-cols-[auto_1fr_auto_auto] items-start gap-x-2 gap-y-2 rounded-md bg-neutral-0 px-4 py-6 shadow-[0_8px_16px_0_rgb(0_0_0/0.16),0_4px_8px_0_rgb(0_0_0/0.08)] dark:shadow-[0_8px_16px_0_rgb(0_0_0/0.5),0_4px_8px_0_rgb(0_0_0/0.3)] max-md:w-full max-md:max-w-full max-md:min-w-0 max-md:grid-cols-[auto_1fr] max-md:p-4 min-[768px]:max-[1024px]:w-full min-[768px]:max-[1024px]:max-w-full min-[768px]:max-[1024px]:min-w-full',
      toast:
        'pointer-events-auto grid w-[min(35rem,100%)] max-w-[50rem] min-w-[min(17.5rem,100%)] grid-cols-[auto_1fr_auto_auto] items-start gap-x-2 gap-y-2 rounded-md bg-neutral-0 px-4 py-6 shadow-[0_8px_16px_0_rgb(0_0_0/0.16),0_4px_8px_0_rgb(0_0_0/0.08)] dark:shadow-[0_8px_16px_0_rgb(0_0_0/0.5),0_4px_8px_0_rgb(0_0_0/0.3)] max-md:w-full max-md:max-w-full max-md:min-w-0 max-md:grid-cols-[auto_1fr] max-md:p-4',
    },
    status: {
      info: 'text-info-600',
      success: 'text-success-600',
      warning: 'text-warning-600',
      error: 'text-error-600',
    },
    layout: {
      default: '',
      center: '',
      wide: '',
      narrow: '',
    },
  },
  compoundVariants: [
    { type: 'system', status: 'info', className: 'bg-info-100' },
    { type: 'system', status: 'success', className: 'bg-success-100' },
    { type: 'system', status: 'warning', className: 'bg-warning-100' },
    { type: 'system', status: 'error', className: 'bg-error-100' },
    {
      type: 'system',
      layout: 'default',
      className: 'max-md:flex-wrap max-md:items-start max-md:gap-x-2 max-md:gap-y-0 max-md:px-4',
    },
    {
      type: 'system',
      layout: 'center',
      className:
        'justify-center gap-2 text-center max-md:flex-wrap max-md:items-center max-md:justify-center max-md:px-4',
    },
    {
      type: 'system',
      layout: 'wide',
      className:
        'justify-between pl-[8.333333%] max-md:flex-wrap max-md:items-start max-md:gap-x-2 max-md:gap-y-0 max-md:px-4',
    },
    {
      type: 'system',
      layout: 'narrow',
      className:
        'justify-between px-[25%] max-md:flex-wrap max-md:items-start max-md:gap-x-2 max-md:gap-y-0 max-md:px-4',
    },
  ],
  defaultVariants: {
    type: 'context',
    status: 'info',
    layout: 'default',
  },
});

type TAlertType = 'context' | 'toast' | 'system';
type TAlertStatus = 'info' | 'success' | 'warning' | 'error';
type TAlertLayout = 'default' | 'center' | 'wide' | 'narrow';

/** UX4G dark keeps the light status hue on icons (-300 in the dark scale); the progress fill stays -600. */
const ALERT_ICON_DARK = {
  info: 'dark:text-info-300',
  success: 'dark:text-success-300',
  warning: 'dark:text-warning-300',
  error: 'dark:text-error-300',
} as const;

const ALERT_STATUS_ICONS = {
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  error: CircleX,
} as const;

interface IAlertContext {
  type: TAlertType;
  layout: TAlertLayout;
}

const ALERT_CONTEXT = createContext<IAlertContext>({ type: 'context', layout: 'default' });

interface IAlertProps extends Omit<ComponentProps<'div'>, 'type'> {
  /** Kind of alert: context card, toast card or system banner. */
  type?: TAlertType;
  /** Status colour and default icon. */
  status?: TAlertStatus;
  /** System layout: default, center, wide or narrow. Ignored by context and toast. */
  layout?: TAlertLayout;
  /** Leading icon. Defaults to the status icon; `false` hides it. */
  icon?: ReactNode;
  /** Shows the close button. */
  dismissible?: boolean;
  /** Accessible name of the close button. */
  closeLabel?: string;
  /** Controlled visibility. */
  open?: boolean;
  /** Initial visibility when uncontrolled. */
  defaultOpen?: boolean;
  /** Called with `false` when the close button is pressed. */
  onOpenChange?: (open: boolean) => void;
}

/**
 * Alert for status feedback, matching UX4G 3.4.
 *
 * - `type`: context (card), toast (card in the toast stack), system (page banner)
 * - `status`: info, success, warning, error
 * - `layout`: system only. default, center, wide, narrow
 *
 * Compose with `AlertTitle`, `AlertDescription`, `AlertActions`, `AlertLink`, `AlertProgress`
 * and `AlertFooter`.
 */
function Alert({
  className,
  type = 'context',
  status = 'info',
  layout = 'default',
  icon,
  dismissible,
  closeLabel = 'Close',
  open,
  defaultOpen = true,
  onOpenChange,
  children,
  ...props
}: IAlertProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isControlled = open !== undefined;
  const visible = isControlled ? open : internalOpen;
  const contextValue = useMemo<IAlertContext>(() => ({ type, layout }), [type, layout]);

  if (!visible) return null;

  const isSystem = type === 'system';
  const StatusIcon = ALERT_STATUS_ICONS[status];
  const leading = icon === undefined ? <StatusIcon aria-hidden /> : icon;

  const handleClose = () => {
    if (!isControlled) setInternalOpen(false);
    onOpenChange?.(false);
  };

  return (
    <ALERT_CONTEXT.Provider value={contextValue}>
      <div
        role={status === 'warning' || status === 'error' ? 'alert' : 'status'}
        data-slot='alert'
        data-type={type}
        data-status={status}
        className={cn(ALERT_VARIANTS({ type, status, layout }), className)}
        {...props}
      >
        {leading !== false && leading !== null && (
          <div
            data-slot='alert-icon'
            className={cn(
              'inline-flex shrink-0 items-center justify-center text-inherit',
              ALERT_ICON_DARK[status],
              isSystem ? '[&>svg]:size-5' : 'col-start-1 row-start-1 [&>svg]:size-6',
            )}
          >
            {leading}
          </div>
        )}
        {children}
        {dismissible && (
          <button
            type='button'
            data-slot='alert-close'
            aria-label={closeLabel}
            onClick={handleClose}
            className={cn(
              'focus-visible:shadow-focus-ring text-neutral inline-flex shrink-0 cursor-pointer items-center rounded-sm bg-transparent p-0 leading-none outline-none [&>svg]:size-6',
              isSystem
                ? cn(
                    'max-md:absolute max-md:top-3 max-md:right-4',
                    layout === 'center'
                      ? 'absolute top-1/2 right-8 -translate-y-1/2 max-md:top-3 max-md:translate-y-0'
                      : layout === 'default'
                        ? ''
                        : '-ml-1.5',
                  )
                : 'col-start-4 row-start-1 ml-2 max-md:absolute max-md:top-4 max-md:right-4 max-md:col-start-auto max-md:row-start-auto max-md:ml-0',
            )}
          >
            <X aria-hidden />
          </button>
        )}
      </div>
    </ALERT_CONTEXT.Provider>
  );
}

/** Wraps title, message and link of a system alert in one baseline row. Transparent in cards. */
function AlertContent({ className, ...props }: ComponentProps<'div'>) {
  const { type, layout } = useContext(ALERT_CONTEXT);

  return (
    <div
      data-slot='alert-content'
      className={cn(
        type === 'system'
          ? cn(
              'flex min-w-0 flex-1 items-baseline gap-1 max-md:basis-[calc(100%-2rem)] max-md:flex-col max-md:items-start max-md:gap-2',
              layout === 'center' &&
                'inline-flex flex-none items-center justify-center gap-3 max-md:contents max-md:[&>[data-slot=alert-description]]:basis-full max-md:[&>[data-slot=alert-link]]:basis-full max-md:[&>[data-slot=alert-link]]:whitespace-normal',
              (layout === 'wide' || layout === 'narrow') && 'justify-start text-start',
            )
          : 'contents',
        className,
      )}
      {...props}
    />
  );
}

/** Alert title. UX4G 3.4: 16px/20px, bold, primary neutral text. */
function AlertTitle({ className, ...props }: ComponentProps<'div'>) {
  const { type } = useContext(ALERT_CONTEXT);

  return (
    <div
      data-slot='alert-title'
      className={cn(
        'text-neutral text-base leading-5 font-bold',
        type !== 'system' && 'col-start-2 row-start-1 min-w-0 break-words max-md:pr-8',
        className,
      )}
      {...props}
    />
  );
}

/** Alert message. UX4G 3.4: 14px/22px regular in a banner, 16px/24px in a card, secondary neutral text. */
function AlertDescription({ className, ...props }: ComponentProps<'div'>) {
  const { type } = useContext(ALERT_CONTEXT);

  return (
    <div
      data-slot='alert-description'
      className={cn(
        'text-sm leading-[22px] text-neutral-700',
        type !== 'system' && 'col-[2/-1] text-base leading-6',
        className,
      )}
      {...props}
    />
  );
}

/** Trailing action slot: links or small buttons. Sits beside the title in a card on desktop. */
function AlertActions({ className, ...props }: ComponentProps<'div'>) {
  const { type, layout } = useContext(ALERT_CONTEXT);

  return (
    <div
      data-slot='alert-actions'
      className={cn(
        'flex items-center',
        type === 'system'
          ? cn(
              'ml-auto shrink-0 gap-4 max-md:mt-2 max-md:ml-0 max-md:basis-full max-md:justify-start max-md:pl-7',
              layout === 'center' && 'ml-0 gap-1',
              (layout === 'wide' || layout === 'narrow') && 'gap-2',
            )
          : 'col-start-3 row-start-1 gap-4 max-md:col-start-2 max-md:row-start-2 max-md:flex-wrap max-md:justify-start max-md:gap-3',
        className,
      )}
      {...props}
    />
  );
}

/** Action link. UX4G 3.4: 16px/20px, medium, primary colour, no underline. */
function AlertLink({ className, ...props }: ComponentProps<'a'>) {
  return (
    <a
      data-slot='alert-link'
      className={cn(
        'focus-visible:shadow-focus-ring text-primary rounded-sm text-base leading-5 font-medium whitespace-nowrap no-underline outline-none',
        className,
      )}
      {...props}
    />
  );
}

interface IAlertProgressProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Progress from 0 to 100. */
  value: number;
  /** Accessible name of the progress bar. Defaults to "Progress". */
  'aria-label'?: string;
  /** Text under the bar. Defaults to the percentage; `false` hides it. */
  label?: ReactNode;
}

/** Progress bar. UX4G 3.4: 8px track, fill in the alert's status colour, 11px/14px label under the bar. */
function AlertProgress({
  className,
  value,
  label,
  'aria-label': ariaLabel = 'Progress',
  ...props
}: IAlertProgressProps) {
  const { type } = useContext(ALERT_CONTEXT);
  const clamped = Math.min(100, Math.max(0, value));
  const isCard = type !== 'system';

  return (
    <div
      data-slot='alert-progress'
      className={cn(
        'flex w-full',
        isCard ? 'col-[2/-1] flex-col items-stretch gap-1' : 'items-center gap-3',
        className,
      )}
      {...props}
    >
      <div
        role='progressbar'
        aria-label={ariaLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
        className={cn(
          'relative h-2 overflow-hidden rounded-md bg-neutral-200 dark:bg-neutral-100',
          isCard ? 'w-full shrink-0' : 'flex-1',
        )}
      >
        <div
          className='h-full min-w-2 rounded-md bg-current transition-[width] duration-300 ease-in-out'
          style={{ width: `${clamped}%` }}
        />
      </div>
      {label !== false && (
        <Label3
          className={cn(
            'font-normal tracking-normal text-neutral-700',
            isCard
              ? 'self-end text-end text-[0.6875rem] leading-[14px]'
              : 'min-w-8 text-end text-sm leading-5',
          )}
        >
          {label ?? `${Math.round(clamped)}%`}
        </Label3>
      )}
    </div>
  );
}

/** Bottom row of a card for secondary actions. */
function AlertFooter({ className, ...props }: ComponentProps<'div'>) {
  const { type } = useContext(ALERT_CONTEXT);

  return (
    <div
      data-slot='alert-footer'
      className={cn(
        'flex items-center gap-4',
        type === 'system' && 'mt-2',
        type !== 'system' && 'col-[2/-1] flex-wrap gap-6 py-2 max-md:gap-3',
        className,
      )}
      {...props}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Toasts                                                              */
/* ------------------------------------------------------------------ */

interface IToast {
  id: string;
  title?: string;
  description?: string;
  /** Status colour and icon. Defaults to `info`. */
  status?: TAlertStatus;
  /** Milliseconds before auto-dismiss. Default 5000; `0` keeps the toast until dismissed. */
  duration?: number;
  /** Action links or buttons, rendered in the card's action slot. */
  actions?: ReactNode;
  /** Shows a progress bar at this value (0 to 100). */
  progress?: number;
}

interface IToastContext {
  toasts: IToast[];
  addToast: (toast: Omit<IToast, 'id'>) => string;
  removeToast: (id: string) => void;
}

const TOAST_CONTEXT = createContext<IToastContext>({
  toasts: [],
  addToast: () => '',
  removeToast: () => {},
});

interface IToastItemProps {
  toast: IToast;
  onDismiss: (id: string) => void;
}

/** One toast in the stack: an `<Alert type='toast'>` built from the toast's fields. */
function ToastItem({ toast, onDismiss }: IToastItemProps) {
  const { id } = toast;
  const handleOpenChange = useCallback(() => onDismiss(id), [onDismiss, id]);

  return (
    <Alert type='toast' status={toast.status} dismissible onOpenChange={handleOpenChange}>
      {toast.title && <AlertTitle>{toast.title}</AlertTitle>}
      {toast.actions && <AlertActions>{toast.actions}</AlertActions>}
      {toast.description && <AlertDescription>{toast.description}</AlertDescription>}
      {toast.progress !== undefined && <AlertProgress value={toast.progress} />}
    </Alert>
  );
}

/**
 * Manages toast state and renders the stack: fixed at the top right, newest on top.
 * Each toast is an `<Alert type='toast'>`.
 */
function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<IToast[]>([]);

  const addToast = useCallback((toast: Omit<IToast, 'id'>) => {
    const id = Math.random().toString(36).slice(2);
    setToasts(prev => [...prev, { ...toast, id }]);

    if (toast.duration !== 0) {
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, toast.duration ?? 5000);
    }

    return id;
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const contextValue = useMemo(
    () => ({ toasts, addToast, removeToast }),
    [toasts, addToast, removeToast],
  );

  return (
    <TOAST_CONTEXT.Provider value={contextValue}>
      {children}
      <div
        data-slot='toast-stack'
        className='pointer-events-none fixed top-6 right-6 z-[9999] flex max-w-fit min-w-[31.25rem] flex-col gap-4 max-md:inset-x-3 max-md:top-3 max-md:right-3 max-md:max-w-full max-md:min-w-0'
      >
        {[...toasts].reverse().map(t => (
          <ToastItem key={t.id} toast={t} onDismiss={removeToast} />
        ))}
      </div>
    </TOAST_CONTEXT.Provider>
  );
}

/** Hook to create and dismiss toast notifications. */
function useToast() {
  const context = useContext(TOAST_CONTEXT);
  return { toast: context.addToast, dismiss: context.removeToast, toasts: context.toasts };
}

export type { TAlertStatus, TAlertType, TAlertLayout, IToast };

export {
  Alert,
  AlertContent,
  AlertTitle,
  AlertDescription,
  AlertActions,
  AlertLink,
  AlertProgress,
  AlertFooter,
  ToastProvider,
  useToast,
  ALERT_VARIANTS,
};
