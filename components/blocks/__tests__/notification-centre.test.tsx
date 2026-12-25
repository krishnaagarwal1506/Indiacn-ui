import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  type INotification,
  type INotificationCentreProps,
  NotificationCentre,
} from '@/components/blocks/notification-centre/notification-centre';
import {
  NotificationCentreEmpty,
  NotificationCentreUnread,
} from '@/components/examples/blocks/notification-centre-demo';

const ITEMS: INotification[] = [
  { id: 'a', group: 'Today', category: 'Info', title: 'First', unread: true },
  {
    id: 'b',
    group: 'Yesterday',
    category: 'Reminder',
    title: 'Second',
    link: { label: 'Resume', href: '#resume' },
  },
];

/** The centre with a list that follows its callbacks, as an app keeps it. */
function Centre(props: Partial<INotificationCentreProps>) {
  const [items, setItems] = useState(ITEMS);
  const handleMarkRead = (ids: string[]) =>
    setItems(all => all.map(item => (ids.includes(item.id) ? { ...item, unread: false } : item)));
  const handleDismiss = (id: string) => setItems(all => all.filter(item => item.id !== id));

  return (
    <NotificationCentre
      notifications={items}
      onMarkRead={handleMarkRead}
      onDismiss={handleDismiss}
      {...props}
    />
  );
}

/** Presses the button with this name. */
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));

describe('NotificationCentre', () => {
  it('puts the unread count in the name of the bell and opens the drawer', () => {
    render(<Centre />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    click('Notifications, 1 unread');
    const dialog = screen.getByRole('dialog', { name: 'Notifications' });
    expect(within(dialog).getAllByRole('heading', { level: 3 })).toHaveLength(2);
  });

  it('filters by read state', () => {
    render(<Centre defaultOpen />);

    fireEvent.click(screen.getByRole('radio', { name: 'Unread' }));
    expect(screen.getByText('First')).toBeInTheDocument();
    expect(screen.queryByText('Second')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: 'Read' }));
    expect(screen.queryByText('First')).not.toBeInTheDocument();
    expect(screen.getByText('Second')).toBeInTheDocument();
  });

  it('marks everything as read, then shows the empty unread filter', async () => {
    render(<Centre defaultOpen defaultFilter='unread' />);

    await act(async () => click('Mark all as read'));
    expect(screen.getByText('No unread notifications')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('0 unread notifications');
    expect(screen.queryByText('Mark all as read')).not.toBeInTheDocument();
  });

  it('dismisses a notification and its empty group', async () => {
    render(<Centre defaultOpen />);

    await act(async () => click('Dismiss: Second'));
    expect(screen.queryByText('Second')).not.toBeInTheDocument();
    expect(screen.queryByText('Yesterday')).not.toBeInTheDocument();
  });

  it('blocks a second call while one is running and shows the returned error', async () => {
    let finish: (result: { error: string }) => void = () => undefined;
    const onMarkRead = vi.fn(() => new Promise<{ error: string }>(resolve => (finish = resolve)));
    render(<NotificationCentre defaultOpen notifications={ITEMS} onMarkRead={onMarkRead} />);

    click('Mark all as read');
    click('Mark all as read');
    click('Mark as read: First');
    expect(onMarkRead).toHaveBeenCalledOnce();
    expect(onMarkRead).toHaveBeenCalledWith(['a']);
    expect(screen.getByRole('button', { name: 'Mark all as read' })).toHaveAttribute(
      'aria-busy',
      'true',
    );

    await act(async () => finish({ error: 'You are offline.' }));
    expect(screen.getByRole('alert')).toHaveTextContent('You are offline.');
  });

  it('shows a general message when the callback throws', async () => {
    render(
      <NotificationCentre
        defaultOpen
        notifications={ITEMS}
        onDismiss={vi.fn().mockRejectedValue(new Error('500'))}
      />,
    );

    click('Dismiss: Second');
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Please try again'));
    expect(screen.queryByRole('button', { name: /Mark/ })).not.toBeInTheDocument();
  });

  it('has no accessibility violations in the list', async () => {
    render(<Centre defaultOpen viewAllHref='#all' />);

    expect(await axe(screen.getByRole('dialog'))).toHaveNoViolations();
  });

  it('has no accessibility violations when empty', async () => {
    render(<NotificationCentreEmpty />);

    expect(screen.getByText('No notifications')).toBeInTheDocument();
    expect(await axe(screen.getByRole('dialog'))).toHaveNoViolations();
  });

  it('has no accessibility violations when closed', async () => {
    const { container } = render(<Centre />);

    expect(await axe(container)).toHaveNoViolations();
  });

  it('opens the demo on the unread filter', () => {
    render(<NotificationCentreUnread />);

    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });
});
