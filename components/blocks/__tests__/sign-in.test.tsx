import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { SignIn } from '@/components/blocks/sign-in/sign-in';
import {
  SignInAadhaar,
  SignInError,
  SignInMobile,
  SignInOtp,
  SignInPassword,
  SignInSuccess,
} from '@/components/examples/blocks/sign-in-demo';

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
const setup = (props: Partial<Parameters<typeof SignIn>[0]> = {}) => {
  const handlers = {
    onSendOtp: vi.fn().mockResolvedValue({ ok: true }),
    onVerifyOtp: vi.fn().mockResolvedValue({ ok: true }),
    onResendOtp: vi.fn().mockResolvedValue({ ok: true }),
    onSignedIn: vi.fn(),
  };
  render(<SignIn header={null} {...handlers} {...props} />);
  return handlers;
};

describe('SignIn', () => {
  it('signs in with a mobile OTP, without saying if the number is known', async () => {
    const { onVerifyOtp, onSignedIn } = setup();
    fill(/Mobile number/, '9876500000');
    await press('Send OTP');

    expect(screen.getByRole('heading', { name: 'Enter OTP' })).toHaveFocus();
    expect(screen.getByText(/If \+91 98765 XXXXX is registered/)).toBeInTheDocument();
    fill(/6-digit OTP/, '123456');
    await press('Verify OTP');
    expect(onVerifyOtp).toHaveBeenCalledWith('123456', 'mobile');
    expect(screen.getByRole('heading', { name: 'Signed in successfully' })).toHaveFocus();
    expect(onSignedIn).toHaveBeenCalledTimes(1);
  });

  it('goes back to the number that was typed', async () => {
    setup();
    fill(/Mobile number/, '9876500000');
    await press('Send OTP');
    await press('Change mobile number');
    expect(screen.getByLabelText(/Mobile number/)).toHaveValue('9876500000');
  });

  it('offers only the methods it has callbacks for', () => {
    setup();
    expect(screen.queryByRole('button', { name: /password|Aadhaar/ })).not.toBeInTheDocument();
  });

  it('gives one message for a wrong username or password', async () => {
    const onPasswordSignIn = vi.fn().mockResolvedValue({ ok: false });
    setup({ onPasswordSignIn });
    await press('Sign in with password');
    await press('Sign in');
    expect(onPasswordSignIn).not.toHaveBeenCalled();
    expect(screen.getByLabelText(/Username/)).toHaveFocus();

    fill(/Username/, ' asha ');
    fill(/^Password/, 'secret');
    await press('Sign in');
    expect(onPasswordSignIn).toHaveBeenCalledWith({ username: 'asha', password: 'secret' });
    expect(screen.getByText('The username or password is not correct.')).toBeInTheDocument();
  });

  it('shows and hides the password', () => {
    setup({ onPasswordSignIn: vi.fn(), initialStep: 'password' });
    const password = screen.getByLabelText(/^Password/, { selector: 'input' });
    expect(password).toHaveAttribute('type', 'password');
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(password).toHaveAttribute('type', 'text');
  });

  it('checks an Aadhaar OTP as such', async () => {
    const { onVerifyOtp } = setup({
      onAadhaarStart: vi.fn().mockResolvedValue({ ok: true }),
      aadhaarConsentText: 'I agree.',
    });
    await press('Sign in with Aadhaar');
    fill(/Aadhaar number/, '234567890124');
    fireEvent.click(screen.getByRole('checkbox'));
    await press('Send OTP');
    expect(screen.getByText(/XXXX XXXX 0124/)).toBeInTheDocument();
    fill(/6-digit OTP/, '123456');
    await press('Verify OTP');
    expect(onVerifyOtp).toHaveBeenCalledWith('123456', 'aadhaar');
  });

  it('shows the lockout the server returned', async () => {
    setup({ onSendOtp: async () => ({ ok: false, lockedUntil: Date.now() + 60_000 }) });
    fill(/Mobile number/, '9876500000');
    await press('Send OTP');
    expect(screen.getByRole('heading', { name: 'Too many incorrect attempts' })).toHaveFocus();
  });

  it.each([
    ['mobile', SignInMobile],
    ['otp', SignInOtp],
    ['aadhaar', SignInAadhaar],
    ['password', SignInPassword],
    ['error', SignInError],
    ['success', SignInSuccess],
  ])('has no accessibility violations: %s', async (_name, Screen) => {
    render(<Screen />);
    // The header has its own tests in portal-shell.
    expect(await axe(document.getElementById('main')!)).toHaveNoViolations();
  });
});
