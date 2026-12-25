'use client';

import { useCallback, useState } from 'react';

import {
  type INotification,
  NotificationCentre,
  type TNotificationFilter,
} from '@/components/blocks/notification-centre/notification-centre';
import { PortalHeader } from '@/components/blocks/portal-shell/portal-header';
import { PortalShell } from '@/components/blocks/portal-shell/portal-shell';
import { PageTitle } from '@/components/blocks/portal-shell/titles';
import { Body1 } from '@/components/ui/typography';

const NOTIFICATIONS: INotification[] = [
  {
    id: 'income-proof',
    group: 'Today',
    category: 'Action required',
    title: 'Income Certificate · Action required',
    message: 'Upload your income proof by 15 Apr to avoid rejection.',
    tone: 'error',
    time: '10:24 AM',
    dateTime: '2026-04-10T10:24+05:30',
    unread: true,
    link: { label: 'Upload now', href: '#upload' },
  },
  {
    id: 'ration-address',
    group: 'Today',
    category: 'Action required',
    title: 'Ration Card Renewal · Address proof needed',
    message: 'The address proof you uploaded is not readable. Upload a clearer copy.',
    tone: 'error',
    time: '9:40 AM',
    dateTime: '2026-04-10T09:40+05:30',
    unread: true,
    link: { label: 'View details', href: '#details' },
  },
  {
    id: 'income-verified',
    group: 'Today',
    category: 'Status update',
    title: 'Income Certificate · Documents verified',
    message: 'Your application is now with a Revenue officer.',
    tone: 'primary',
    time: '8:03 AM',
    dateTime: '2026-04-10T08:03+05:30',
    unread: true,
  },
  {
    id: 'draft-expiring',
    group: 'Yesterday',
    category: 'Reminder',
    title: 'Draft expiring · Domicile Certificate',
    message: 'Your draft expires in 5 days.',
    tone: 'warning',
    time: '8:03 AM',
    dateTime: '2026-04-09T08:03+05:30',
  },
  {
    id: 'pan-review',
    group: 'Yesterday',
    category: 'Info',
    title: 'PAN Correction · Status update',
    message: 'Under review by Income Tax Dept.',
    tone: 'info',
    time: '8:03 AM',
    dateTime: '2026-04-09T08:03+05:30',
  },
  {
    id: 'birth-submitted',
    group: 'Earlier this week',
    category: 'Info',
    title: 'Birth Certificate · Submitted',
    tone: 'info',
    time: '7 Apr, 8:03 AM',
    dateTime: '2026-04-07T08:03+05:30',
  },
];

const NO_NOTIFICATIONS: INotification[] = [];

interface IDemoProps {
  initial?: INotification[];
  defaultOpen?: boolean;
  defaultFilter?: TNotificationFilter;
}

function CentreDemo({ initial = NOTIFICATIONS, defaultOpen = true, defaultFilter }: IDemoProps) {
  const [notifications, setNotifications] = useState(initial);

  const handleMarkRead = useCallback((ids: string[]) => {
    setNotifications(current =>
      current.map(item => (ids.includes(item.id) ? { ...item, unread: false } : item)),
    );
  }, []);
  const handleDismiss = useCallback((id: string) => {
    setNotifications(current => current.filter(item => item.id !== id));
  }, []);

  return (
    <PortalShell
      header={
        <PortalHeader
          actions={
            <NotificationCentre
              notifications={notifications}
              defaultOpen={defaultOpen}
              defaultFilter={defaultFilter}
              onMarkRead={handleMarkRead}
              onDismiss={handleDismiss}
              viewAllHref='#all'
              preferencesHref='#preferences'
            />
          }
        />
      }
    >
      <PageTitle>Dashboard</PageTitle>
      <Body1 className='mt-2 text-neutral-700'>
        Open the bell in the header to see your notifications.
      </Body1>
    </PortalShell>
  );
}

export function NotificationCentreList() {
  return <CentreDemo />;
}

export function NotificationCentreBell() {
  return <CentreDemo defaultOpen={false} />;
}

export function NotificationCentreUnread() {
  return <CentreDemo defaultFilter='unread' />;
}

export function NotificationCentreEmpty() {
  return <CentreDemo initial={NO_NOTIFICATIONS} />;
}
