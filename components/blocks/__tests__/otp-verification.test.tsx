import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { MobileStep } from '@/components/blocks/otp-verification/mobile-step';
import { OtpVerification } from '@/components/blocks/otp-verification/otp-verification';
import {
  OtpVerificationEnter,
  OtpVerificationLast,
  OtpVerificationLocked,
  OtpVerificationResend,
  OtpVerificationSuccess,
  OtpVerificationWrong,
} from '@/components/examples/blocks/otp-verification-demo';

/** The OTP field. */
const field = () => screen.getByRole('textbox', { name: /6-digit OTP/ });

/** Types a code and submits it. */
const submit = (code: string) => {
  fireEvent.change(field(), { target: { value: code } });
  fireEvent.click(screen.getByRole('button', { name: 'Verify OTP' }));
};

/** Renders the block with callbacks that accept everything. */
const setup = (props: Partial<Parameters<typeof OtpVerification>[0]> = {}) => {
  const onVerify = vi.fn().mockResolvedValue({ ok: true });
  const onResend = vi.fn().mockResolvedValue({ ok: true });
  const view = render(
    <OtpVerification header={null} onVerify={onVerify} onResend={onResend} {...props} />,
  );
  return { onVerify, onResend, ...view };
};

describe('OtpVerification', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('does not send an incomplete code', () => {
    const { onVerify } = setup();
    submit('123');

    expect(onVerify).not.toHaveBeenCalled();
    expect(field()).toHaveAttribute('aria-invalid', 'true');
    expect(field()).toHaveAccessibleDescription('Enter all 6 digits of the OTP');
    expect(field()).toHaveFocus();
  });

  it('sends the code once and moves focus to the success heading', async () => {
    const onVerified = vi.fn();
    let finish: (value: { ok: true }) => void = () => undefined;
    const onVerify = vi.fn(() => new Promise<{ ok: true }>(resolve => (finish = resolve)));
    setup({ onVerify, onVerified, continueHref: '/home' });
    submit('123456');
    fireEvent.click(screen.getByRole('button', { name: 'Verify OTP' }));
    fireEvent.submit(field().closest('form')!);

    expect(onVerify).toHaveBeenCalledExactlyOnceWith('123456');
    expect(screen.getByRole('button', { name: 'Verify OTP' })).toHaveAttribute('aria-busy', 'true');

    await act(async () => finish({ ok: true }));
    expect(screen.getByRole('heading', { level: 1, name: 'Verified' })).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Continue' })).toHaveAttribute('href', '/home');
    expect(onVerified).toHaveBeenCalledTimes(1);
  });

  it('shows the attempts the server returned and clears the wrong code', async () => {
    setup({
      onVerify: async () => ({
        ok: false,
        message: 'Incorrect OTP',
        attemptsLeft: 1,
        maxAttempts: 3,
        lockMinutes: 30,
      }),
    });
    submit('000000');

    expect(await screen.findByText('Incorrect OTP')).toBeInTheDocument();
    expect(
      screen.getByText('Attempt 2 of 3. This is your last attempt before a 30-minute lockout.'),
    ).toBeInTheDocument();
    expect(field()).toHaveValue('');
    await waitFor(() => expect(field()).toHaveFocus());
  });

  it('reports a request that failed', async () => {
    setup({ onVerify: vi.fn().mockRejectedValue(new Error('offline')) });
    submit('123456');

    expect(await screen.findByText(/Check your connection/)).toBeInTheDocument();
    expect(field()).toHaveValue('123456');
  });

  it('locks until the time the server gave, then lets the person try again', async () => {
    vi.useFakeTimers();
    setup({ onVerify: async () => ({ ok: false, lockedUntil: Date.now() + 5_000 }) });
    submit('000000');
    await act(async () => undefined);

    expect(screen.getByRole('heading', { name: 'Too many incorrect attempts' })).toHaveFocus();
    expect(screen.getByRole('timer')).toHaveTextContent('00:05');
    expect(screen.getByRole('textbox')).toBeDisabled();

    act(() => vi.advanceTimersByTime(5_000));
    expect(screen.getByText(/You can try again now/)).toBeInTheDocument();
    expect(field()).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Resend OTP' })).toBeEnabled();
  });

  it('waits before a resend, then sends and returns focus to the field', async () => {
    vi.useFakeTimers();
    const { onResend } = setup({ resendSeconds: 3 });
    expect(screen.queryByRole('button', { name: 'Resend OTP' })).not.toBeInTheDocument();
    act(() => vi.advanceTimersByTime(3_000));

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Resend OTP' }));
    });
    expect(onResend).toHaveBeenCalledTimes(1);
    expect(screen.getByText('A new OTP has been sent.')).toBeInTheDocument();
    expect(screen.getByRole('timer')).toHaveTextContent('Resend in 00:03');
    expect(field()).toHaveFocus();
  });

  it('offers a voice call once resending is allowed', async () => {
    const onVoiceCall = vi.fn().mockResolvedValue({ ok: false, message: 'Calls are busy.' });
    setup({ resendSeconds: 0, onVoiceCall });
    fireEvent.click(screen.getByRole('button', { name: 'Get OTP by voice call' }));

    expect(await screen.findByText('Calls are busy.')).toBeInTheDocument();
  });

  it.each([
    ['enter', OtpVerificationEnter],
    ['resend', OtpVerificationResend],
    ['wrong', OtpVerificationWrong],
    ['last', OtpVerificationLast],
    ['locked', OtpVerificationLocked],
    ['success', OtpVerificationSuccess],
  ])('has no accessibility violations: %s', async (_name, Screen) => {
    render(<Screen />);
    // The header has its own tests in portal-shell.
    expect(await axe(document.getElementById('main')!)).toHaveNoViolations();
  });
});

describe('MobileStep', () => {
  it('checks the number and accepts +91 and spaces', async () => {
    const onSendOtp = vi.fn().mockResolvedValue({ ok: true });
    const onSent = vi.fn();
    render(<MobileStep title='Sign in' onSendOtp={onSendOtp} onSent={onSent} />);
    const mobile = screen.getByRole('textbox', { name: /Mobile number/ });
    const send = screen.getByRole('button', { name: 'Send OTP' });

    fireEvent.click(send);
    expect(mobile).toHaveFocus();
    expect(mobile).toHaveAccessibleDescription('Enter your mobile number');

    fireEvent.change(mobile, { target: { value: '+91 98765 00000' } });
    fireEvent.click(send);
    await waitFor(() => expect(onSent).toHaveBeenCalledWith('9876500000', { ok: true }));
    expect(onSendOtp).toHaveBeenCalledExactlyOnceWith('9876500000');
  });
});
