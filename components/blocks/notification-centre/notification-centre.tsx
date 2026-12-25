'use client';

import { Bell } from 'lucide-react';
import { useCallback, useState } from 'react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Chip, ChipGroup } from '@/components/ui/chip';
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import {
  EmptyState,
  EmptyStateDescription,
  EmptyStateMedia,
  EmptyStateTitle,
} from '@/components/ui/empty-state';
import { Link } from '@/components/ui/link';
import {
  NotificationGroup,
  NotificationItem,
  NotificationList,
  type TNotificationTone,
} from '@/components/ui/notification-item';

/** Return `{ error }` to show a message; anything else counts as done. */
type TNotificationResult = void | { error?: string };

interface INotification {
  id: string;
  /** Heading the notification sits under, such as "Today". Keep the array in display order. */
  group: string;
  /** Kind of notification in words, such as "Action required". */
  category: string;
  title: string;
  message?: string;
  tone?: TNotificationTone;
  time?: string;
  /** The same time for machines, in ISO 8601. */
  dateTime?: string;
  unread?: boolean;
  /** Where the person can act on it. */
  link?: { label: string; href: string; external?: boolean };
}

type TNotificationFilter = 'all' | 'unread' | 'read';

const FILTER_LABELS: Record<TNotificationFilter, string> = {
  all: 'All',
  unread: 'Unread',
  read: 'Read',
};

const FILTERS = Object.keys(FILTER_LABELS) as TNotificationFilter[];

const EMPTY_COPY: Record<TNotificationFilter, { title: string; description: string }> = {
  all: {
    title: 'No notifications',
    description: "You're all caught up! New notifications will appear here.",
  },
  unread: { title: 'No unread notifications', description: 'You have read everything.' },
  read: { title: 'No read notifications', description: 'Notifications you read will appear here.' },
};

const GENERIC_ERROR = 'Something went wrong. Please try again.';

const MAX_COUNT = 99;

/** The notifications under their group headings, in the order the groups first appear. */
function groupNotifications(notifications: INotification[]) {
  const groups = new Map<string, INotification[]>();
  for (const notification of notifications) {
    const group = groups.get(notification.group);
    if (group) group.push(notification);
    else groups.set(notification.group, [notification]);
  }
  return [...groups];
}

interface INotificationCentreProps {
  /** Newest first. The app owns this list and updates it after a callback. */
  notifications: INotification[];
  /** Marks these ids as read. Also called when a notification's link is followed. */
  onMarkRead?: (ids: string[]) => TNotificationResult | Promise<TNotificationResult>;
  /** Removes a notification. Leave it out to hide the dismiss buttons. */
  onDismiss?: (id: string) => TNotificationResult | Promise<TNotificationResult>;
  /** Page with every notification, linked from the foot of the drawer. */
  viewAllHref?: string;
  /** Page where the person chooses what to receive. */
  preferencesHref?: string;
  defaultOpen?: boolean;
  defaultFilter?: TNotificationFilter;
}

/** Header bell with an unread count, and the drawer that lists the notifications. */
function NotificationCentre({
  notifications,
  onMarkRead,
  onDismiss,
  viewAllHref,
  preferencesHref,
  defaultOpen = false,
  defaultFilter = 'all',
}: INotificationCentreProps) {
  const [filter, setFilter] = useState<TNotificationFilter>(defaultFilter);
  // Ids being changed, so one slow request does not hold up the others.
  const [pending, setPending] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const unreadIds = notifications.filter(({ unread }) => unread).map(({ id }) => id);
  const unreadCount = unreadIds.length;
  const shown = notifications.filter(
    ({ unread }) => filter === 'all' || (filter === 'unread') === Boolean(unread),
  );

  const handleFilter = useCallback(
    (value: string) => setFilter(FILTERS.find(option => option === value) ?? 'all'),
    [],
  );

  const run = async (
    key: string,
    action: () => TNotificationResult | Promise<TNotificationResult>,
  ) => {
    if (pending.includes(key)) return;
    setPending(keys => [...keys, key]);
    setError(null);
    try {
      const result = await action();
      if (result?.error) setError(result.error);
    } catch {
      setError(GENERIC_ERROR);
    } finally {
      setPending(keys => keys.filter(other => other !== key));
    }
  };

  const markRead = (key: string, ids: string[]) => {
    // Everything is being marked already.
    if (pending.includes('all')) return;
    if (onMarkRead) void run(key, () => onMarkRead(ids));
  };
  const handleMarkAll = () => markRead('all', unreadIds);
  const dismiss = (id: string) => {
    if (onDismiss) void run(id, () => onDismiss(id));
  };

  const unreadText = `${unreadCount} unread ${unreadCount === 1 ? 'notification' : 'notifications'}`;

  return (
    <Drawer defaultOpen={defaultOpen}>
      <DrawerTrigger asChild>
        <Button
          variant='text'
          iconButton
          aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
          className='mobile:size-11 relative'
        >
          <Bell aria-hidden className='size-5' />
          {unreadCount > 0 && (
            <Badge type='digit' color='error' className='absolute top-0 right-0'>
              {unreadCount > MAX_COUNT ? `${MAX_COUNT}+` : unreadCount}
            </Badge>
          )}
        </Button>
      </DrawerTrigger>
      <DrawerContent className='gap-0 px-0'>
        <DrawerHeader closeLabel='Close notifications' className='px-5 py-4'>
          <DrawerTitle aria-level={2}>Notifications</DrawerTitle>
          <DrawerDescription className='text-sm/5'>{unreadText}</DrawerDescription>
        </DrawerHeader>
        {/* Says the new count after something is marked as read or dismissed. */}
        <div role='status' className='sr-only'>
          {unreadText}
        </div>
        {notifications.length > 0 && (
          <div className='flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-neutral-300 px-5 py-3'>
            <ChipGroup
              type='choice'
              aria-label='Show'
              value={filter}
              onValueChange={handleFilter}
              className='gap-2'
            >
              {FILTERS.map(value => (
                <Chip key={value} value={value} className='mobile:min-h-11 mobile:px-3'>
                  {FILTER_LABELS[value]}
                </Chip>
              ))}
            </ChipGroup>
            {onMarkRead && unreadCount > 0 && (
              <Button
                variant='text'
                size='s'
                loading={pending.includes('all')}
                onClick={handleMarkAll}
                className='mobile:min-h-11'
              >
                Mark all as read
              </Button>
            )}
          </div>
        )}
        {error && (
          <div className='px-5 py-3'>
            <Alert status='error' live>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </div>
        )}
        <DrawerBody className='flex flex-col py-0'>
          {shown.length === 0 ? (
            <EmptyState className='m-auto px-5 py-10'>
              <EmptyStateMedia>
                <div className='bg-primary-100 text-primary flex size-18 items-center justify-center rounded-full'>
                  <Bell aria-hidden className='size-7' />
                </div>
              </EmptyStateMedia>
              <EmptyStateTitle className='font-semibold'>
                {EMPTY_COPY[filter].title}
              </EmptyStateTitle>
              <EmptyStateDescription>{EMPTY_COPY[filter].description}</EmptyStateDescription>
            </EmptyState>
          ) : (
            <NotificationList>
              {groupNotifications(shown).map(([group, items]) => (
                <NotificationGroup key={group} label={group}>
                  {items.map(({ id, group: _group, message, link, unread, ...item }) => {
                    const canMark = unread && onMarkRead;
                    return (
                      <NotificationItem
                        key={id}
                        {...item}
                        unread={unread}
                        onDismiss={onDismiss && dismiss.bind(null, id)}
                        action={
                          (link || canMark) && (
                            <>
                              {link && (
                                <Link
                                  size='s'
                                  href={link.href}
                                  external={link.external}
                                  onClick={canMark ? markRead.bind(null, id, [id]) : undefined}
                                  className='mobile:min-h-11'
                                >
                                  {link.label}
                                </Link>
                              )}
                              {canMark && (
                                <Button
                                  variant='text'
                                  color='neutral'
                                  size='s'
                                  aria-label={`Mark as read: ${item.title}`}
                                  loading={pending.includes(id)}
                                  onClick={markRead.bind(null, id, [id])}
                                  className='mobile:min-h-11 -mx-3'
                                >
                                  Mark as read
                                </Button>
                              )}
                            </>
                          )
                        }
                      >
                        {message}
                      </NotificationItem>
                    );
                  })}
                </NotificationGroup>
              ))}
            </NotificationList>
          )}
        </DrawerBody>
        {(viewAllHref || preferencesHref) && (
          <DrawerFooter className='flex-wrap justify-between px-5 py-4'>
            {viewAllHref && (
              <Link size='s' href={viewAllHref} className='mobile:min-h-11'>
                View all notifications
              </Link>
            )}
            {preferencesHref && (
              <Link size='s' href={preferencesHref} className='mobile:min-h-11'>
                Notification preferences
              </Link>
            )}
          </DrawerFooter>
        )}
      </DrawerContent>
    </Drawer>
  );
}

export type { INotification, INotificationCentreProps, TNotificationFilter, TNotificationResult };
export { NotificationCentre };
