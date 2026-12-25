import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { AadhaarAuthentication } from '@/components/blocks/aadhaar-authentication/aadhaar-authentication';
import {
  AadhaarAuthenticationEntry,
  AadhaarAuthenticationFace,
  AadhaarAuthenticationFailure,
  AadhaarAuthenticationLocked,
  AadhaarAuthenticationOperator,
  AadhaarAuthenticationOtp,
  AadhaarAuthenticationSuccess,
} from '@/components/examples/blocks/aadhaar-authentication-demo';

/** jsdom has none, and the Radix checkbox measures itself with one. */
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('ResizeObserver', ResizeObserverStub);

/** Made up: it has a correct check digit, and is the sample in the input-aadhaar docs. */
const SAMPLE = '234567890124';

/** The Aadhaar field. */
const field = () => screen.getByRole('textbox', { name: /Aadhaar number/ });

/** Clicks a button and lets its promise settle. */
const press = (name: string) =>
  act(async () => {
    fireEvent.click(screen.getByRole('button', { name, hidden: true }));
  });

/** Renders the block with callbacks that accept everything. */
const setup = (props: Partial<Parameters<typeof AadhaarAuthentication>[0]> = {}) => {
  const onStart = vi.fn().mockResolvedValue({ ok: true });
  render(
    <AadhaarAuthentication
      header={null}
      consentText='I agree.'
      onStart={onStart}
      onVerifyOtp={vi.fn().mockResolvedValue({ ok: true, reference: 'TXN-1' })}
      onResendOtp={vi.fn().mockResolvedValue({ ok: true })}
      {...props}
    />,
  );
  return { onStart };
};

/** Fills in the first screen and sends it. */
const start = async (button = 'Send OTP') => {
  fireEvent.change(field(), { target: { value: SAMPLE } });
  fireEvent.click(screen.getByRole('checkbox', { name: /I agree/ }));
  await press(button);
};

/** Fills in the OTP and sends it. */
const enterOtp = async () => {
  fireEvent.change(screen.getByRole('textbox', { name: /OTP/ }), { target: { value: '123456' } });
  await press('Verify OTP');
};

describe('AadhaarAuthentication', () => {
  it('needs a valid number and consent before it sends anything', async () => {
    const { onStart } = setup();
    await press('Send OTP');
    expect(field()).toHaveFocus();
    expect(field()).toHaveAccessibleDescription('Enter your Aadhaar number');

    fireEvent.change(field(), { target: { value: SAMPLE } });
    await press('Send OTP');
    const consent = screen.getByRole('checkbox', { name: /I agree/ });
    expect(consent).not.toBeChecked();
    expect(consent).toHaveFocus();
    expect(consent).toHaveAccessibleDescription('Tick the box to agree before you continue');
    expect(onStart).not.toHaveBeenCalled();
  });

  it('shows only the masked number after entry, and the transaction at the end', async () => {
    const { onStart } = setup();
    await start();
    expect(onStart).toHaveBeenCalledExactlyOnceWith({ aadhaar: SAMPLE, method: 'otp' });
    expect(screen.getByText(/XXXX XXXX 0124/)).toBeInTheDocument();
    expect(document.body).not.toHaveTextContent('2345');

    await enterOtp();
    expect(screen.getByRole('heading', { name: 'Authentication successful' })).toHaveFocus();
    expect(screen.getByRole('definition')).toHaveTextContent('TXN-1');
  });

  it('hides the number when the field is not in use, with a button to show it', () => {
    setup();
    expect(field().className).toContain('not-focus:');
    fireEvent.click(screen.getByRole('button', { name: 'Show Aadhaar number' }));
    expect(field().className).not.toContain('not-focus:');
  });

  it('shows a failure and goes back to the OTP or the entry', async () => {
    setup({
      onVerifyOtp: async () => ({ ok: false, message: 'Not correct.', attemptsLeft: 2 }),
    });
    await start();
    await enterOtp();
    expect(screen.getByRole('heading', { name: 'Authentication failed' })).toHaveFocus();
    expect(screen.getByText('2 attempts left before a lockout.')).toBeInTheDocument();

    await press('Try again');
    expect(screen.getByRole('heading', { name: 'Enter OTP' })).toBeInTheDocument();
    await enterOtp();
    await press('Try a different method');
    expect(field()).toHaveValue('');
  });

  it('shows the lockout the server returned', async () => {
    setup({
      onStart: async () => ({ ok: false, lockedUntil: Date.now() + 3_600_000 }),
      support: { label: 'Contact support', href: '/support' },
    });
    await start();
    expect(screen.getByRole('heading', { name: 'Aadhaar authentication locked' })).toHaveFocus();
    expect(screen.getByRole('timer')).toHaveTextContent('01:00:00');
    expect(screen.getByRole('link', { name: 'Contact support' })).toBeInTheDocument();
  });

  it('offers face authentication with a way back to OTP', async () => {
    const onVerified = vi.fn();
    const { onStart } = setup({ biometric: { stage: 'success' }, onVerified });
    fireEvent.click(screen.getByRole('radio', { name: 'Face authentication' }));
    await start('Continue');

    expect(onStart).toHaveBeenCalledWith({ aadhaar: SAMPLE, method: 'face' });
    expect(screen.getByRole('heading', { name: 'Face authentication' })).toHaveFocus();
    expect(onVerified).not.toHaveBeenCalled();
    await press('Continue');
    expect(onVerified).toHaveBeenCalledTimes(1);
  });

  it('asks the citizen before an operator goes on', async () => {
    setup({ operator: { name: 'Asha Rao', id: 'VLE-1' }, operatorConsentText: 'I consent.' });
    await press('Continue with consent');
    expect(screen.getByRole('checkbox', { name: /I consent/ })).toHaveFocus();

    fireEvent.click(screen.getByRole('checkbox', { name: /I consent/ }));
    await press('Continue with consent');
    expect(field()).toBeInTheDocument();
  });

  it.each([
    ['entry', AadhaarAuthenticationEntry],
    ['otp', AadhaarAuthenticationOtp],
    ['face', AadhaarAuthenticationFace],
    ['success', AadhaarAuthenticationSuccess],
    ['failure', AadhaarAuthenticationFailure],
    ['locked', AadhaarAuthenticationLocked],
    ['operator', AadhaarAuthenticationOperator],
  ])('has no accessibility violations: %s', async (_name, Screen) => {
    render(<Screen />);
    // The header has its own tests in portal-shell.
    expect(await axe(document.getElementById('main')!)).toHaveNoViolations();
  });
});
