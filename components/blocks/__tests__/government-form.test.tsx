import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { GovernmentForm } from '@/components/blocks/government-form';
import {
  GovernmentFormDefault,
  GovernmentFormErrorSummary,
  GovernmentFormInlineError,
  GovernmentFormSubmissionError,
  GovernmentFormSuccess,
} from '@/components/examples/blocks/government-form-demo';

const VALID = {
  mobile: '9876543210',
  email: 'ramesh@example.com',
  aadhaar: '234567890124',
  state: 'Kerala',
  maritalStatus: 'single',
  confirmed: true,
  termsAccepted: true,
};

/** Root-level function "renderForm" should have a JSDoc comment */
/** The server accepts everything. */
const accept = () => undefined;

/** Root-level function "renderForm" should have a JSDoc comment */
const renderForm = (props: Partial<Parameters<typeof GovernmentForm>[0]> = {}) =>
  render(
    <GovernmentForm
      fullName='Ramesh Kumar'
      states={['Kerala', 'Punjab']}
      onSubmit={accept}
      header={null}
      dashboardHref='#dashboard'
      applicationHref='#application'
      {...props}
    />,
  );

/** Root-level function "submit" should have a JSDoc comment */
const submit = () => fireEvent.click(screen.getByText('Continue'));

/** jsdom has no ResizeObserver, which the Radix radio, checkbox and slider need. */
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeAll(() => {
  vi.stubGlobal('ResizeObserver', ResizeObserverStub);
});

describe('GovernmentForm', () => {
  it('lists every error, links it to its field and focuses the first', async () => {
    const onSubmit = vi.fn();
    renderForm({ onSubmit });

    submit();

    expect(onSubmit).not.toHaveBeenCalled();
    const summary = screen.getByRole('alert');
    expect(summary).toHaveTextContent('7 fields need your attention');
    const mobile = screen.getByLabelText(/Mobile number/);
    await waitFor(() => expect(mobile).toHaveFocus());
    expect(mobile).toHaveAccessibleDescription('Mobile number must be 10 digits.');
    for (const link of summary.querySelectorAll('a')) {
      expect(document.getElementById(link.hash.slice(1))).toBeInTheDocument();
    }
  });

  it('checks a field when it is left and clears the error once it is right', async () => {
    renderForm();
    const email = screen.getByLabelText(/Email address/);

    fireEvent.change(email, { target: { value: 'ramesh@example' } });
    expect(email).not.toBeInvalid();
    fireEvent.blur(email);
    expect(email).toBeInvalid();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    fireEvent.change(email, { target: { value: 'ramesh@example.com' } });
    expect(email).not.toBeInvalid();
  });

  it('hides a complete Aadhaar number and clears it to change it', async () => {
    renderForm();
    const field = () => screen.getByLabelText(/^Aadhaar number/);

    fireEvent.change(field(), { target: { value: '234567890124' } });
    fireEvent.blur(field());
    expect(field()).toHaveValue('XXXX XXXX 0124');

    await userEvent.click(screen.getByRole('button', { name: 'Change Aadhaar number' }));
    expect(field()).toHaveValue('');
    expect(field()).toHaveFocus();
  });

  it('strips a pasted country code from the mobile number', () => {
    renderForm();
    const mobile = screen.getByLabelText(/Mobile number/);

    fireEvent.change(mobile, { target: { value: '+91 98765 43210' } });

    expect(mobile).toHaveValue('9876543210');
  });

  it('keeps the answers and shows the message when sending fails', async () => {
    renderForm({ initialValues: VALID, onSubmit: () => Promise.resolve('Server is down.') });

    submit();

    expect(await screen.findByRole('alert')).toHaveTextContent('Server is down.');
    expect(screen.getByLabelText(/Email address/)).toHaveValue('ramesh@example.com');
  });

  it('sends once and moves focus to the success heading', async () => {
    let finish: () => void = () => undefined;
    const onSubmit = vi.fn(() => new Promise<void>(resolve => (finish = resolve)));
    renderForm({ initialValues: VALID, onSubmit });

    submit();
    submit();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining(VALID));

    finish();
    expect(await screen.findByRole('heading', { name: 'Application sent' })).toHaveFocus();
  });

  it('saves the current answers as a draft', () => {
    const onSaveDraft = vi.fn();
    renderForm({ initialValues: { state: 'Punjab' }, onSaveDraft });

    fireEvent.click(screen.getByRole('button', { name: 'Save as draft' }));

    expect(onSaveDraft).toHaveBeenCalledWith(expect.objectContaining({ state: 'Punjab' }));
  });

  it.each([
    ['default', GovernmentFormDefault],
    ['inline error', GovernmentFormInlineError],
    ['error summary', GovernmentFormErrorSummary],
    ['submission error', GovernmentFormSubmissionError],
    ['success', GovernmentFormSuccess],
  ])('%s has no axe violations', async (_name, Screen) => {
    const { container } = render(<Screen />);
    // The header has its own tests.
    expect(await axe(container.querySelector('main')!)).toHaveNoViolations();
  });
});
