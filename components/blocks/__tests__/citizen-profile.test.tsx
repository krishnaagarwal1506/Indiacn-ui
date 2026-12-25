import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { ContactCard } from '@/components/blocks/citizen-profile/contact-card';
import { DeleteAccount } from '@/components/blocks/citizen-profile/delete-account';
import { NotificationSettings } from '@/components/blocks/citizen-profile/notification-settings';
import {
  CitizenProfileDefault,
  CitizenProfileDeleteAccount,
  CitizenProfileEditing,
} from '@/components/examples/blocks/citizen-profile-demo';

/** Renders the contact card with sample props, plus overrides. */
const renderPage = (props: Partial<Parameters<typeof ContactCard>[0]> = {}) =>
  render(
    <ContactCard
      contact={{ email: 'ramesh@example.com', mobile: '9876543210', language: 'en' }}
      languages={[
        { code: 'en', label: 'English' },
        { code: 'hi', label: 'Hindi' },
      ]}
      onSave={vi.fn()}
      {...props}
    />,
  );

/** Clicks a control by its accessible name and waits for updates. */
const click = (name: string) =>
  act(async () => {
    fireEvent.click(screen.getByRole('button', { name }));
  });

describe('CitizenProfile', () => {
  it('moves focus into the form and back', async () => {
    renderPage();
    await click('Edit personal information');
    expect(screen.getByLabelText(/Email address/)).toHaveFocus();

    await click('Cancel');
    expect(screen.getByRole('button', { name: 'Edit personal information' })).toHaveFocus();
  });

  it('checks the fields and focuses the first error', async () => {
    const onSave = vi.fn();
    renderPage({ onSave, defaultEditing: true });
    fireEvent.change(screen.getByLabelText(/Mobile number/), { target: { value: '12345' } });
    await click('Save changes');

    const mobile = screen.getByLabelText(/Mobile number/);
    expect(mobile).toHaveFocus();
    expect(mobile).toHaveAccessibleDescription(/10-digit mobile number/);
    expect(onSave).not.toHaveBeenCalled();
  });

  it('saves a mobile number without its country code and closes the form', async () => {
    const onSave = vi.fn();
    renderPage({ onSave, defaultEditing: true });
    fireEvent.change(screen.getByLabelText(/Mobile number/), {
      target: { value: '+91 91234 56780' },
    });
    fireEvent.change(screen.getByLabelText(/Language/), { target: { value: 'hi' } });
    await click('Save changes');

    expect(onSave).toHaveBeenCalledWith({
      email: 'ramesh@example.com',
      mobile: '9123456780',
      language: 'hi',
    });
    expect(screen.queryByLabelText(/Email address/)).not.toBeInTheDocument();
  });

  it('keeps the form open when saving fails', async () => {
    renderPage({ onSave: () => ({ error: 'This email is in use.' }), defaultEditing: true });
    await click('Save changes');

    expect(screen.getByRole('alert')).toHaveTextContent('This email is in use.');
    expect(screen.getByLabelText(/Email address/)).toBeInTheDocument();
  });

  it('puts a switch back when the change fails', async () => {
    const onChange = vi.fn().mockRejectedValue(new Error('offline'));
    render(
      <NotificationSettings
        channels={[{ id: 'sms', label: 'SMS', description: 'Text messages', enabled: true }]}
        onChange={onChange}
      />,
    );
    const toggle = screen.getByRole('switch', { name: 'SMS' });
    await act(async () => {
      fireEvent.click(toggle);
    });

    expect(onChange).toHaveBeenCalledWith('sms', false);
    expect(toggle).toBeChecked();
    expect(screen.getByRole('alert')).toHaveTextContent('Please try again');
  });

  it('deletes only after the dialog, which stays open while it runs', async () => {
    let finish: () => void = () => {};
    const onDelete = vi.fn(() => new Promise<void>(resolve => (finish = resolve)));
    render(<DeleteAccount policy='This cannot be undone.' onDelete={onDelete} />);
    await click('Delete my account');
    expect(onDelete).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toHaveAccessibleDescription('This cannot be undone.');

    await click('Delete account');
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await act(async () => finish());
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it('has no accessibility violations by default', async () => {
    render(<CitizenProfileDefault />);
    expect(await axe(document.getElementById('main')!)).toHaveNoViolations();
  });

  it('has no accessibility violations while editing', async () => {
    render(<CitizenProfileEditing />);
    expect(await axe(document.getElementById('main')!)).toHaveNoViolations();
  });

  it('has no accessibility violations in the delete dialog', async () => {
    render(<CitizenProfileDeleteAccount />);
    expect(await axe(screen.getByRole('dialog'))).toHaveNoViolations();
  });
});
