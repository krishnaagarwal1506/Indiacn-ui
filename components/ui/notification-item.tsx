'use client';

import { ComponentProps, MouseEvent, ReactNode, useCallback, useId } from 'react';

import { Badge } from '@/components/ui/badge';
import { CloseButton } from '@/components/ui/close-button';
import { Tag } from '@/components/ui/tag';
import { Body2, Body3, Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 notification item: 12px 20px padding on neutral-0 with a 1px
 * neutral-300 bottom border, an 8px status dot 4px from the top and 12px from
 * the text. Text lines are 4px apart: a row with the category (12/16 bold) and
 * the time (12/16), then the title (14/20 bold), the message (12/16) and a 14px
 * action link. Group header: 12px 20px on neutral-100, 12/16 bold, uppercase.
 *
 * Departures from 3.4: groups are lists under a heading; unread is stated with a
 * tag and a bolder title, where 3.4 has no read state in its markup; an optional
 * dismiss button; secondary text is neutral-700.
 */

type TNotificationTone = 'primary' | 'success' | 'warning' | 'error' | 'info';

/** What focus can move to in a neighbouring item. */
const FOCUSABLE = 'a[href], button:not(:disabled)';

/** Holds one or more `NotificationGroup`s. */
function NotificationList({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot='notification-list'
      className={cn('bg-neutral-0 w-full', className)}
      {...props}
    />
  );
}

interface INotificationGroupProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** Heading of the group, such as "Today". */
  label: string;
  /** Level of the heading, to fit the outline of the page. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

/** Notifications that belong together, usually by date, as a list under a heading. */
function NotificationGroup({
  className,
  label,
  headingLevel = 3,
  children,
  ...props
}: INotificationGroupProps) {
  const labelId = useId();

  return (
    <div data-slot='notification-group' className={className} {...props}>
      <div
        id={labelId}
        role='heading'
        aria-level={headingLevel}
        className='bg-neutral-100 px-5 py-3 text-xs/4 font-bold text-neutral-700 uppercase'
      >
        {label}
      </div>
      {/* `role` restores list semantics that Safari drops with `list-style: none`. */}
      <ul role='list' aria-labelledby={labelId} className='m-0 list-none p-0'>
        {children}
      </ul>
    </div>
  );
}

interface INotificationItemProps extends Omit<ComponentProps<'li'>, 'title'> {
  /** What kind of notification it is, in words. The dot only repeats this in colour. */
  category: string;
  title: string;
  /** Colour of the dot. */
  tone?: TNotificationTone;
  /** Time as shown, such as "10:24 AM". */
  time?: string;
  /** The same time for machines, such as "2026-04-10T10:24+05:30". */
  dateTime?: string;
  unread?: boolean;
  /** Text of the unread tag. */
  unreadLabel?: string;
  /** Links or buttons under the message. */
  action?: ReactNode;
  /** Shows the dismiss button. Remove the item when it is called. */
  onDismiss?: () => void;
  /** Accessible name of the dismiss button. */
  dismissLabel?: string;
}

/** One notification. Use inside a `NotificationGroup`; the message goes in `children`. */
function NotificationItem({
  className,
  category,
  title,
  tone = 'primary',
  time,
  dateTime,
  unread = false,
  unreadLabel = 'Unread',
  action,
  onDismiss,
  dismissLabel = `Dismiss: ${title}`,
  children,
  ...props
}: INotificationItemProps) {
  const handleDismiss = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      const item = event.currentTarget.closest<HTMLElement>('[data-slot="notification-item"]');
      const items = Array.from(
        item
          ?.closest('[data-slot="notification-list"]')
          ?.querySelectorAll<HTMLElement>('[data-slot="notification-item"]') ?? [],
      );
      const index = item ? items.indexOf(item) : -1;
      const next = [...items.slice(index + 1), ...items.slice(0, Math.max(index, 0)).reverse()]
        .map(neighbour => neighbour.querySelector<HTMLElement>(FOCUSABLE))
        .find(Boolean);

      onDismiss?.();
      // The button goes away with the item, so move focus to a neighbour rather than lose it.
      requestAnimationFrame(() => {
        if (item && !item.isConnected && next?.isConnected) next.focus();
      });
    },
    [onDismiss],
  );

  return (
    <li
      data-slot='notification-item'
      data-unread={unread || undefined}
      className={cn(
        'bg-neutral-0 m-0 flex items-start gap-3 border-b border-neutral-300 px-5 py-3',
        className,
      )}
      {...props}
    >
      <Badge color={tone} className='mt-1' />
      <div className='flex min-w-0 flex-1 flex-col gap-1 break-words'>
        <div className='flex flex-wrap items-center justify-between gap-x-3 gap-y-1'>
          <div className='flex flex-wrap items-center gap-2'>
            <Label2 className='font-bold tracking-normal text-neutral-700'>{category}</Label2>
            {unread && <Tag size='s'>{unreadLabel}</Tag>}
          </div>
          {time && (
            <time dateTime={dateTime} className='text-xs/4 text-neutral-700'>
              {time}
            </time>
          )}
        </div>
        <Body2
          className={cn(
            'text-neutral m-0 tracking-normal',
            unread ? 'font-bold' : 'font-medium text-neutral-700',
          )}
        >
          {title}
        </Body2>
        {children && <Body3 className='m-0 tracking-normal text-neutral-700'>{children}</Body3>}
        {action && <div className='mt-1 flex flex-wrap items-center gap-x-4 gap-y-1'>{action}</div>}
      </div>
      {onDismiss && (
        <CloseButton
          size='sm'
          label={dismissLabel}
          onClick={handleDismiss}
          className='mobile:size-11 mobile:-my-2 -my-1 -mr-2'
        />
      )}
    </li>
  );
}

export type { INotificationGroupProps, INotificationItemProps, TNotificationTone };

export { NotificationGroup, NotificationItem, NotificationList };
