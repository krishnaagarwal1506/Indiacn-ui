import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { ForgotPassword } from '@/components/blocks/forgot-password/forgot-password';
import {
  ForgotPasswordMobile,
  ForgotPasswordNew,
  ForgotPasswordOtp,
  ForgotPasswordRecovery,
  ForgotPasswordSuccess,
} from '@/components/examples/blocks/forgot-password-demo';

/** jsdom has none, and the Radix checkbox measures itself with one. */
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('ResizeObserver', ResizeObserverStub);

/** Clicks a button and lets its promise settle. */
const press = (name: string) =>
  act(async () => {
    fireEvent.click(screen.getByRole('button', { name, hidden: true }));
  });

/** Types into a field. */
const fill = (label: RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label, { selector: 'input, select' }), {
    target: { value },
  });

/** Renders the block with callbacks that accept everything. */
const setup = (props: Partial<Parameters<typeof ForgotPassword>[0]> = {}) => {
  const handlers = {
    onSendOtp: vi.fn().mockResolvedValue({ ok: true }),
    onVerifyOtp: vi.fn().mockResolvedValue({ ok: true }),
    onResendOtp: vi.fn().mockResolvedValue({ ok: true }),
    onResetPassword: vi.fn().mockResolvedValue({ ok: true }),
  };
  render(<ForgotPassword header={null} signInHref='/sign-in' {...handlers} {...props} />);
  return handlers;
};

describe('ForgotPassword', () => {
  it('asks for an OTP without saying if the number is known', async () => {
    setup();
    fill(/Mobile number/, '9876500000');
    await press('Send OTP');
    expect(screen.getByText(/If \+91 98765 XXXXX is registered/)).toBeInTheDocument();
    fill(/6-digit OTP/, '123456');
    await press('Verify OTP');
    expect(screen.getByRole('heading', { name: 'Create new password' })).toHaveFocus();
  });

  it('saves the new password and leads to sign in', async () => {
    const { onResetPassword } = setup({ initialStep: 'password' });
    fill(/^Password/, 'Str0ng@pass');
    fill(/Confirm password/, 'Str0ng@pass');
    await press('Reset password');

    expect(onResetPassword).toHaveBeenCalledExactlyOnceWith('Str0ng@pass');
    expect(screen.getByRole('heading', { name: 'Password reset successfully' })).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/sign-in');
  });

  it('shows a refused password', async () => {
    setup({
      initialStep: 'password',
      onResetPassword: async () => ({ ok: false, message: 'Choose one you have not used before.' }),
    });
    fill(/^Password/, 'Str0ng@pass');
    fill(/Confirm password/, 'Str0ng@pass');
    await press('Reset password');
    expect(screen.getByText('Choose one you have not used before.')).toBeInTheDocument();
  });

  it('recovers through Aadhaar', async () => {
    const { onVerifyOtp } = setup({
      onAadhaarStart: vi.fn().mockResolvedValue({ ok: true }),
      aadhaarConsentText: 'I agree.',
    });
    await press('Recover with Aadhaar');
    fill(/Aadhaar number/, '234567890124');
    fireEvent.click(screen.getByRole('checkbox'));
    await press('Send OTP');
    fill(/6-digit OTP/, '123456');
    await press('Verify OTP');
    expect(onVerifyOtp).toHaveBeenCalledWith('123456', 'aadhaar');
    expect(screen.getByRole('heading', { name: 'Create new password' })).toHaveFocus();
  });

  it.each([
    ['mobile', ForgotPasswordMobile],
    ['otp', ForgotPasswordOtp],
    ['new password', ForgotPasswordNew],
    ['success', ForgotPasswordSuccess],
    ['recovery', ForgotPasswordRecovery],
  ])('has no accessibility violations: %s', async (_name, Screen) => {
    render(<Screen />);
    // The header has its own tests in portal-shell.
    expect(await axe(document.getElementById('main')!)).toHaveNoViolations();
  });
});
