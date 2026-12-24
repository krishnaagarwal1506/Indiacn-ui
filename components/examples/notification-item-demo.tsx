'use client';

import { useCallback, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Link } from '@/components/ui/link';
import {
  NotificationGroup,
  NotificationItem,
  NotificationList,
} from '@/components/ui/notification-item';

export function NotificationItemDefault() {
  return (
    <NotificationList className='max-w-lg'>
      <NotificationGroup label='Today'>
        <NotificationItem
          unread
          tone='error'
          category='Action required'
          title='Income Certificate: income proof needed'
          time='10:24 AM'
          dateTime='2026-04-10T10:24+05:30'
          action={
            <Link href='#upload' size='s'>
              Upload now
            </Link>
          }
        >
          Upload your income proof by 15 Apr to avoid rejection.
        </NotificationItem>
        <NotificationItem
          category='Status update'
          title='Income Certificate: under review'
          time='8:03 AM'
          dateTime='2026-04-10T08:03+05:30'
        >
          Your documents were verified. An officer is reviewing the application.
        </NotificationItem>
      </NotificationGroup>
      <NotificationGroup label='Yesterday'>
        <NotificationItem
          tone='warning'
          category='Reminder'
          title='Draft expiring: Income Certificate'
          time='8:03 AM'
          dateTime='2026-04-09T08:03+05:30'
        >
          Your draft expires in 5 days.
        </NotificationItem>
      </NotificationGroup>
    </NotificationList>
  );
}

export function NotificationItemTones() {
  return (
    <NotificationList className='max-w-lg'>
      <NotificationGroup label='Kinds of notification'>
        <NotificationItem
          tone='error'
          category='Action required'
          title='Upload your income proof'
        />
        <NotificationItem tone='warning' category='Reminder' title='Your draft expires in 5 days' />
        <NotificationItem category='Status update' title='Your documents were verified' />
        <NotificationItem tone='success' category='Approved' title='Your certificate is ready' />
        <NotificationItem tone='info' category='Info' title='PAN Correction: under review' />
      </NotificationGroup>
    </NotificationList>
  );
}

const INITIAL_ITEMS = [
  { id: 'income', title: 'Income Certificate: under review' },
  { id: 'birth', title: 'Birth Certificate: submitted' },
  { id: 'pan', title: 'PAN Correction: under review' },
];

export function NotificationItemDismissible() {
  const [items, setItems] = useState(INITIAL_ITEMS);
  const handleReset = useCallback(() => setItems(INITIAL_ITEMS), []);
  const dismiss = (id: string) => setItems(current => current.filter(item => item.id !== id));

  if (items.length === 0) {
    return (
      <Button variant='outline' onClick={handleReset}>
        Show the notifications again
      </Button>
    );
  }

  return (
    <NotificationList className='max-w-lg'>
      <NotificationGroup label='Earlier this week'>
        {items.map(({ id, title }) => (
          <NotificationItem
            key={id}
            tone='info'
            category='Info'
            title={title}
            time='8:03 AM'
            onDismiss={dismiss.bind(null, id)}
          />
        ))}
      </NotificationGroup>
    </NotificationList>
  );
}
