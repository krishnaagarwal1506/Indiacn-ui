import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { type IReminder, Reminders } from '@/components/blocks/reminders/reminders';
import {
  RemindersDraftExpired,
  RemindersSeveral,
} from '@/components/examples/blocks/reminders-demo';

const REMINDER: IReminder = {
  id: 'draft',
  kind: 'draft-expiring',
  title: '5 days left',
  message: 'Your draft expires soon.',
};

/** The region that holds the reminders. */
const getRegion = () => screen.getByRole('region', { name: 'Reminders' });

describe('Reminders', () => {
  it('says what kind of reminder it is and links to the next step', () => {
    render(<Reminders reminders={[{ ...REMINDER, link: { label: 'Resume', href: '#r' } }]} />);

    expect(within(getRegion()).getByText(/^Draft reminder:/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Resume' })).toBeInTheDocument();
  });

  it('keeps a polite live region, so later reminders are announced', () => {
    const { rerender } = render(<Reminders reminders={[]} />);
    expect(getRegion()).toHaveAttribute('aria-live', 'polite');

    rerender(<Reminders reminders={[REMINDER]} />);
    expect(getRegion()).toHaveTextContent('Your draft expires soon.');
    expect(getRegion().contains(document.activeElement)).toBe(false);
  });

  it('reports which reminder was closed', () => {
    const onDismiss = vi.fn();
    render(<Reminders reminders={[REMINDER]} onDismiss={onDismiss} />);
    fireEvent.click(screen.getByRole('button', { name: 'Close reminder: 5 days left' }));

    expect(onDismiss.mock.calls[0][0]).toBe('draft');
    expect(screen.queryByText('5 days left')).not.toBeInTheDocument();
  });

  it('moves focus on when a reminder is closed', async () => {
    render(<RemindersSeveral />);
    const [first] = screen.getAllByRole('button', { name: /^Close reminder/ });
    first.focus();
    fireEvent.click(first);

    await waitFor(() =>
      expect(screen.getByRole('link', { name: 'Resume application' })).toHaveFocus(),
    );
    expect(within(getRegion()).getAllByRole('listitem')).toHaveLength(2);
  });

  it('has no accessibility violations with one reminder', async () => {
    render(<RemindersDraftExpired />);

    expect(await axe(getRegion())).toHaveNoViolations();
  });

  it('has no accessibility violations with several', async () => {
    render(<RemindersSeveral />);

    expect(await axe(getRegion())).toHaveNoViolations();
  });
});
