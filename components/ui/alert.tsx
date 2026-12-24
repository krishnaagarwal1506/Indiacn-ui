'use client';

import { cva } from 'class-variance-authority';
import { CircleCheck, CircleX, Info, TriangleAlert, X } from 'lucide-react';
import {
  ComponentProps,
  createContext,
  FocusEvent,
  KeyboardEvent,
  MouseEvent,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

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
 * - toast: the context card inside a fixed stack (one of four corners, 24px inset, 16px gap,
 *   31.25rem). New toasts slide in from their side, behind motion-safe.
 * Title is 16/20 bold, message 14/22 regular (16/24 on a card), link 16/20 medium in primary.
 * The status colour (-600 on the -100 soft fill) only tints the icon; text is neutral.
 */
const ALERT_VARIANTS = cva('group/alert relative box-border', {
  variants: {
    type: {
      system: 'flex min-h-12 w-full items-center gap-4 px-8 py-3',
      context:
        'grid w-[min(35rem,100%)] max-w-[50rem] min-w-[min(17.5rem,100%)] grid-cols-[auto_1fr_auto_auto] items-start gap-x-2 gap-y-2 rounded-md bg-neutral-0 px-4 py-6 shadow-l3 max-md:w-full max-md:max-w-full max-md:min-w-0 max-md:grid-cols-[auto_1fr] max-md:p-4 min-[768px]:max-[1024px]:w-full min-[768px]:max-[1024px]:max-w-full min-[768px]:max-[1024px]:min-w-full',
      toast:
        'pointer-events-auto grid w-[min(35rem,100%)] max-w-[50rem] min-w-[min(17.5rem,100%)] grid-cols-[auto_1fr_auto_auto] items-start gap-x-2 gap-y-2 rounded-md bg-neutral-0 px-4 py-6 shadow-l3 max-md:w-full max-md:max-w-full max-md:min-w-0 max-md:grid-cols-[auto_1fr] max-md:p-4',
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
    {
      type: 'system',
      status: 'warning',
      /* neutral-700 on this orange is 4.31:1 in dark mode. */
      className: 'bg-warning-100 **:data-[slot=alert-description]:text-neutral-800',
    },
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

/** UX4G's icon-status role: the -600 hue in both themes. The progress fill keeps the root's -600 step. */
const ALERT_ICON_COLOR = {
  info: 'text-info-icon',
  success: 'text-success-icon',
  warning: 'text-warning-icon',
  error: 'text-error-icon',
} as const;

/** Visually hidden prefix, so the status is not carried by the icon alone. */
const ALERT_STATUS_LABELS = {
  info: 'Info',
  success: 'Success',
  warning: 'Warning',
  error: 'Error',
} as const;

/** Elements focus can move to when a dismissed alert takes the focused close button with it. */
const TABBABLE =
  'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

/**
 * The tabbable element after `el` in document order, else the one before it. Skips elements that
 * are not rendered (`display: none`, `visibility: hidden`), which cannot take focus.
 */
function findFocusAround(el: HTMLElement): HTMLElement | null {
  const all = Array.from(document.querySelectorAll<HTMLElement>(TABBABLE)).filter(
    node =>
      !el.contains(node) &&
      !node.closest('[hidden], [inert]') &&
      // Older browsers lack checkVisibility(); treat their candidates as visible.
      (typeof node.checkVisibility !== 'function' ||
        node.checkVisibility({ checkVisibilityCSS: true, visibilityProperty: true })),
  );
  const after = all.find(
    node => el.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING,
  );
  if (after) return after;
  const before = all.filter(
    node => el.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_PRECEDING,
  );
  return before.at(-1) ?? null;
}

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
  /**
   * Makes the alert a live region. Off by default: an alert on the page at load is not news.
   * `true` picks by status (`alert` for warning and error, `status` otherwise); `'polite'` and
   * `'assertive'` force one. A `role` prop overrides this. Toasts are announced by `ToastProvider`.
   */
  live?: boolean | 'polite' | 'assertive';
  /** Visually hidden status prefix read before the content. Defaults to the status name; `false` hides it. */
  statusLabel?: string | false;
}

/**
 * Alert for status feedback, matching UX4G 3.4.
 *
 * - `type`: context (card), toast (card in the toast stack), system (page banner)
 * - `status`: info, success, warning, error
 * - `layout`: system only. default, center, wide, narrow
 *
 * Compose with `AlertTitle`, `AlertDescription`, `AlertActions`, `AlertLink`, `AlertProgress`
 * and `AlertFooter`. Not a live region unless `live` is set.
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
  live = false,
  statusLabel,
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

  const liveRole =
    live === 'assertive' || (live === true && (status === 'warning' || status === 'error'))
      ? 'alert'
      : live
        ? 'status'
        : undefined;
  const prefix = statusLabel ?? ALERT_STATUS_LABELS[status];

  const handleClose = (e: MouseEvent<HTMLButtonElement>) => {
    const button = e.currentTarget;
    const root = button.closest<HTMLElement>('[data-slot="alert"]');
    // ToastProvider moves focus for its own toasts.
    const inStack = !!button.closest('[data-slot="toast-stack"]');
    const hadFocus = document.activeElement === button;
    const next = root && hadFocus && !inStack ? findFocusAround(root) : null;
    if (!isControlled) setInternalOpen(false);
    onOpenChange?.(false);
    // Wait for the re-render, and only move focus if the alert really went away (a controlled
    // parent may keep it open).
    if (next) {
      requestAnimationFrame(() => {
        if (root && !root.isConnected && next.isConnected) next.focus();
      });
    }
  };

  return (
    <ALERT_CONTEXT.Provider value={contextValue}>
      <div
        role={liveRole}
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
              ALERT_ICON_COLOR[status],
              isSystem ? '[&>svg]:size-5' : 'col-start-1 row-start-1 [&>svg]:size-6',
            )}
          >
            {leading}
          </div>
        )}
        {prefix !== false && (
          // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- screen-reader-only status prefix
          <span className='sr-only'>{`${prefix}: `}</span>
        )}
        {children}
        {dismissible && (
          <button
            type='button'
            data-slot='alert-close'
            aria-label={closeLabel}
            onClick={handleClose}
            className={cn(
              'focus-visible:shadow-focus-ring text-neutral inline-flex shrink-0 cursor-pointer items-center rounded-sm bg-transparent p-0 leading-none focus-visible:outline-hidden [&>svg]:size-6',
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
        'focus-visible:shadow-focus-ring text-primary rounded-sm text-base leading-5 font-medium whitespace-nowrap no-underline focus-visible:outline-hidden',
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
          'bg-neutral-subtle relative h-2 overflow-hidden rounded-md',
          isCard ? 'w-full shrink-0' : 'flex-1',
        )}
      >
        <div
          className='h-full min-w-2 rounded-md bg-current transition-[width] duration-300 ease-in-out motion-reduce:transition-none'
          style={{ width: `${clamped}%` }}
        />
      </div>
      {label !== false && (
        // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- 3.4's 11px/14px progress label has no typography component; a plain span avoids the typography dependency
        <span
          className={cn(
            'font-normal text-neutral-700',
            isCard
              ? 'self-end text-end text-[0.6875rem] leading-[14px]'
              : 'min-w-8 text-end text-sm leading-5',
          )}
        >
          {label ?? `${Math.round(clamped)}%`}
        </span>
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

type TToastPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

interface IToast {
  id: string;
  title?: string;
  description?: string;
  /** Status colour and icon. Defaults to `info`. */
  status?: TAlertStatus;
  /**
   * Milliseconds before auto-dismiss; `0` keeps the toast until dismissed. Defaults to the
   * provider's `duration` (5000), or `0` when the toast has `actions`.
   */
  duration?: number;
  /** Action links or buttons, rendered in the card's action slot. */
  actions?: ReactNode;
  /** Shows a progress bar at this value (0 to 100). */
  progress?: number;
}

type TToastOptions = Omit<IToast, 'id'>;

interface IToastContext {
  toasts: IToast[];
  addToast: (toast: TToastOptions) => string;
  updateToast: (id: string, toast: Partial<TToastOptions>) => void;
  removeToast: (id: string) => void;
}

const TOAST_CONTEXT = createContext<IToastContext | null>(null);

/** How long an announcement stays in the hidden live region (Radix Toast uses the same). */
const ANNOUNCE_MS = 1000;

/** UX4G 3.4 `.ux4g-alert-{position}`: 24px from the corner, 12px under 768px. */
const TOAST_POSITIONS: Record<TToastPosition, string> = {
  'top-left': 'top-6 left-6 max-md:top-3',
  'top-right': 'top-6 right-6 max-md:top-3',
  'bottom-left': 'bottom-6 left-6 max-md:bottom-3',
  'bottom-right': 'bottom-6 right-6 max-md:bottom-3',
};

const DEFAULT_HOTKEY = ['F8'];

const MODIFIER_NAMES: Record<string, string> = {
  altKey: 'Alt',
  ctrlKey: 'Control',
  metaKey: 'Meta',
  shiftKey: 'Shift',
};

/** `aria-keyshortcuts` text for a hotkey, e.g. `['altKey', 'KeyT']` → `Alt+T`. */
function hotkeyLabel(keys: string[]) {
  return keys.map(k => MODIFIER_NAMES[k] ?? k.replace(/^(Key|Digit)/, '')).join('+');
}

let toastCount = 0;

/** A unique toast id: `crypto.randomUUID()` where available, else a counter. */
function createToastId() {
  toastCount += 1;
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `toast-${toastCount}`;
}

/** The text a screen reader hears for a toast, status first. */
function toastAnnouncement({ status = 'info', title, description }: TToastOptions) {
  return [`${ALERT_STATUS_LABELS[status]}:`, title, description].filter(Boolean).join(' ');
}

interface IToastItemProps {
  toast: IToast;
  position: TToastPosition;
  paused: boolean;
  defaultDuration: number;
  onDismiss: (id: string) => void;
}

/** One toast in the stack: an `<Alert type='toast'>` built from the toast's fields, with its own timer. */
function ToastItem({ toast, position, paused, defaultDuration, onDismiss }: IToastItemProps) {
  const { id } = toast;
  const duration = toast.duration ?? (toast.actions ? 0 : defaultDuration);
  const remaining = useRef(duration);
  const handleOpenChange = useCallback(() => onDismiss(id), [onDismiss, id]);

  const handleKeyDown = (e: KeyboardEvent<HTMLLIElement>) => {
    if (e.key !== 'Escape') return;
    e.stopPropagation();
    onDismiss(id);
  };

  // A new duration (through update) restarts the countdown.
  useEffect(() => {
    remaining.current = duration;
  }, [duration]);

  // Counts down while not paused. The cleanup keeps the time left, and clears the timer on
  // dismiss or unmount.
  useEffect(() => {
    if (!duration || paused) return;
    const startedAt = Date.now();
    const timer = setTimeout(() => onDismiss(id), Math.max(0, remaining.current));
    return () => {
      clearTimeout(timer);
      remaining.current -= Date.now() - startedAt;
    };
  }, [duration, paused, id, onDismiss]);

  return (
    <li
      data-slot='toast'
      data-toast-id={id}
      onKeyDown={handleKeyDown}
      className={cn(
        'pointer-events-auto flex max-md:w-full',
        'motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300 motion-safe:ease-[cubic-bezier(.16,1,.3,1)]',
        position.endsWith('left')
          ? 'motion-safe:slide-in-from-left-full'
          : 'motion-safe:slide-in-from-right-full',
      )}
    >
      <Alert type='toast' status={toast.status} dismissible onOpenChange={handleOpenChange}>
        {toast.title && <AlertTitle>{toast.title}</AlertTitle>}
        {toast.actions && <AlertActions>{toast.actions}</AlertActions>}
        {toast.description && <AlertDescription>{toast.description}</AlertDescription>}
        {toast.progress !== undefined && <AlertProgress value={toast.progress} />}
      </Alert>
    </li>
  );
}

interface IToastProviderProps {
  children: ReactNode;
  /** Corner of the toast stack. UX4G 3.4 positions. */
  position?: TToastPosition;
  /** Default auto-dismiss time in milliseconds. */
  duration?: number;
  /** Accessible name of the stack's landmark. */
  label?: string;
  /** Keys that move focus to the stack (`KeyboardEvent.code` or a modifier such as `altKey`). */
  hotkey?: string[];
}

/**
 * Manages toast state and renders the stack, matching UX4G 3.4's `.ux4g-alert-container`.
 *
 * - The stack is a `region` landmark named "Notifications". F8 (`hotkey`) focuses it.
 * - Toasts pause while the stack is hovered or holds focus. Escape dismisses the focused toast.
 * - New toasts sit furthest from the corner, as in 3.4: below the others at the top, above them
 *   at the bottom.
 * - Two hidden live regions (polite, assertive) are always mounted, so a new toast is announced
 *   reliably: info and success politely, warning and error at once.
 */
function ToastProvider({
  children,
  position = 'top-right',
  duration = 5000,
  label = 'Notifications',
  hotkey = DEFAULT_HOTKEY,
}: IToastProviderProps) {
  const [toasts, setToasts] = useState<IToast[]>([]);
  const [hovered, setHovered] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [announcements, setAnnouncements] = useState<
    { key: string; text: string; assertive: boolean }[]
  >([]);
  const stackRef = useRef<HTMLElement>(null);
  // The latest list, written before every state update, so update() and dismiss() see a toast
  // created in the same tick.
  const toastsRef = useRef(toasts);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const announceTimers = useRef(new Set<ReturnType<typeof setTimeout>>());

  const commitToasts = useCallback((change: (prev: IToast[]) => IToast[]) => {
    toastsRef.current = change(toastsRef.current);
    setToasts(toastsRef.current);
  }, []);

  useEffect(() => {
    const timers = announceTimers.current;
    return () => {
      timers.forEach(clearTimeout);
      timers.clear();
    };
  }, []);

  const announce = useCallback((toast: TToastOptions) => {
    const key = createToastId();
    const assertive = toast.status === 'warning' || toast.status === 'error';
    setAnnouncements(prev => [...prev, { key, text: toastAnnouncement(toast), assertive }]);
    const timer = setTimeout(() => {
      announceTimers.current.delete(timer);
      setAnnouncements(prev => prev.filter(a => a.key !== key));
    }, ANNOUNCE_MS);
    announceTimers.current.add(timer);
  }, []);

  const addToast = useCallback(
    (toast: TToastOptions) => {
      const id = createToastId();
      commitToasts(prev => [...prev, { ...toast, id }]);
      announce(toast);
      return id;
    },
    [announce, commitToasts],
  );

  const updateToast = useCallback(
    (id: string, partial: Partial<TToastOptions>) => {
      const current = toastsRef.current.find(t => t.id === id);
      if (!current) return;
      const next = { ...current, ...partial };
      commitToasts(prev => prev.map(t => (t.id === id ? next : t)));
      // Progress ticks stay quiet; a new title, message or status is announced.
      if (
        next.title !== current.title ||
        next.description !== current.description ||
        next.status !== current.status
      ) {
        announce(next);
      }
    },
    [announce, commitToasts],
  );

  const removeToast = useCallback(
    (id: string) => {
      const stack = stackRef.current;
      const items = stack
        ? Array.from(stack.querySelectorAll<HTMLElement>('[data-slot="toast"]'))
        : [];
      const item = items.find(el => el.dataset.toastId === id);

      // If the closing toast holds focus, move it first: to the next toast, else the previous
      // one, else back to where it was before it entered the stack.
      if (item && item.contains(document.activeElement)) {
        const index = items.indexOf(item);
        const candidates = [...items.slice(index + 1), ...items.slice(0, index).reverse()];
        const target =
          candidates.map(el => el.querySelector<HTMLElement>(TABBABLE)).find(Boolean) ??
          (returnFocusRef.current?.isConnected ? returnFocusRef.current : null);
        if (target) target.focus();
        else (document.activeElement as HTMLElement | null)?.blur();
      }

      commitToasts(prev => prev.filter(t => t.id !== id));
      if (toastsRef.current.length === 0) setHovered(false);
    },
    [commitToasts],
  );

  // F8 (or `hotkey`) moves focus to the stack, Radix Toast's convention.
  const hotkeyId = hotkey.join('+');
  useEffect(() => {
    const keys = hotkeyId.split('+').filter(Boolean);
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      const pressed =
        keys.length > 0 &&
        keys.every(
          key =>
            (event as unknown as Record<string, unknown>)[key] === true ||
            event.code === key ||
            event.key === key,
        );
      const stack = stackRef.current;
      if (!pressed || !stack || toastsRef.current.length === 0) return;
      event.preventDefault();
      const active = document.activeElement as HTMLElement | null;
      if (active && !stack.contains(active)) returnFocusRef.current = active;
      stack.focus();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [hotkeyId]);

  const handleFocus = (e: FocusEvent<HTMLElement>) => {
    const from = e.relatedTarget as HTMLElement | null;
    if (from && !e.currentTarget.contains(from)) returnFocusRef.current = from;
    setFocusWithin(true);
  };

  const handleBlur = (e: FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusWithin(false);
  };

  const handlePointerEnter = () => setHovered(true);
  const handlePointerLeave = () => setHovered(false);

  const contextValue = useMemo(
    () => ({ toasts, addToast, updateToast, removeToast }),
    [toasts, addToast, updateToast, removeToast],
  );

  const paused = hovered || focusWithin;
  const ordered = position.startsWith('bottom') ? [...toasts].reverse() : toasts;

  return (
    <TOAST_CONTEXT.Provider value={contextValue}>
      {children}
      <section
        ref={stackRef}
        data-slot='toast-stack'
        data-position={position}
        aria-label={label}
        aria-keyshortcuts={hotkeyLabel(hotkey) || undefined}
        tabIndex={-1}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        className={cn(
          'focus-visible:shadow-focus-ring pointer-events-none fixed z-[9999] max-w-fit min-w-[31.25rem] rounded-md focus-visible:outline-hidden max-md:inset-x-3 max-md:max-w-full max-md:min-w-0',
          TOAST_POSITIONS[position],
        )}
      >
        <ol className='m-0 flex list-none flex-col gap-4 p-0'>
          {ordered.map(t => (
            <ToastItem
              key={t.id}
              toast={t}
              position={position}
              paused={paused}
              defaultDuration={duration}
              onDismiss={removeToast}
            />
          ))}
        </ol>
      </section>
      <div data-slot='toast-announcer' role='status' aria-live='polite' className='sr-only'>
        {announcements
          .filter(a => !a.assertive)
          .map(a => (
            <div key={a.key}>{a.text}</div>
          ))}
      </div>
      <div data-slot='toast-announcer' role='alert' aria-live='assertive' className='sr-only'>
        {announcements
          .filter(a => a.assertive)
          .map(a => (
            <div key={a.key}>{a.text}</div>
          ))}
      </div>
    </TOAST_CONTEXT.Provider>
  );
}

/** Warns once per call in development when `useToast()` has no `ToastProvider` above it. */
function warnNoProvider(method: string) {
  if (process.env.NODE_ENV !== 'production') {
    console.warn(`useToast().${method}() was called outside a <ToastProvider>; nothing happened.`);
  }
}

const NO_PROVIDER: IToastContext = {
  toasts: [],
  addToast: () => {
    warnNoProvider('toast');
    return '';
  },
  updateToast: () => warnNoProvider('update'),
  removeToast: () => warnNoProvider('dismiss'),
};

/**
 * Hook to create, update and dismiss toasts. Returns `{ toast, update, dismiss, toasts }`.
 * Must be used inside `ToastProvider`; without one it warns in development and does nothing.
 */
function useToast() {
  const context = useContext(TOAST_CONTEXT) ?? NO_PROVIDER;
  return {
    toast: context.addToast,
    update: context.updateToast,
    dismiss: context.removeToast,
    toasts: context.toasts,
  };
}

export type { TAlertStatus, TAlertType, TAlertLayout, TToastPosition, IToast };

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
