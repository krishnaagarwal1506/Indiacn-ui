import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  NotificationItemDefault,
  NotificationItemDismissible,
} from '@/components/examples/notification-item-demo';
import {
  NotificationGroup,
  NotificationItem,
  NotificationList,
} from '@/components/ui/notification-item';

describe('NotificationItem', () => {
  it('groups items in a list named by its heading', () => {
    render(<NotificationItemDefault />);

    expect(screen.getByRole('heading', { level: 3, name: 'Today' })).toBeInTheDocument();
    const today = screen.getByRole('list', { name: 'Today' });
    expect(within(today).getAllByRole('listitem')).toHaveLength(2);
  });

  it('states the kind and the unread state in text', () => {
    render(<NotificationItemDefault />);
    const [first, second] = screen.getAllByRole('listitem');

    expect(within(first).getByText('Action required')).toBeInTheDocument();
    expect(within(first).getByText('Unread')).toBeInTheDocument();
    expect(within(second).queryByText('Unread')).not.toBeInTheDocument();
    expect(within(first).getByRole('link', { name: 'Upload now' })).toHaveAttribute(
      'href',
      '#upload',
    );
  });

  it('gives the time a machine-readable value', () => {
    render(<NotificationItemDefault />);

    expect(screen.getByText('10:24 AM')).toHaveAttribute('datetime', '2026-04-10T10:24+05:30');
  });

  it('shows a dismiss button only with onDismiss, named after the item', () => {
    const onDismiss = vi.fn();
    render(
      <NotificationList>
        <NotificationGroup label='Today' headingLevel={2}>
          <NotificationItem category='Info' title='Submitted' onDismiss={onDismiss} />
          <NotificationItem category='Info' title='Approved' />
        </NotificationGroup>
      </NotificationList>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss: Submitted' }));
    expect(onDismiss).toHaveBeenCalledOnce();
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
  });

  it('moves focus to the next item, or the previous one after the last', async () => {
    render(<NotificationItemDismissible />);
    fireEvent.click(screen.getByRole('button', { name: /Birth Certificate/ }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /PAN Correction/ })).toHaveFocus(),
    );
    fireEvent.click(screen.getByRole('button', { name: /PAN Correction/ }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /Income Certificate/ })).toHaveFocus(),
    );
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<NotificationItemDefault />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
