import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { InputOTP, InputOTPCountdown, InputOTPResend } from '@/components/ui/input-otp';

/** Root-level function "field" should have a JSDoc comment */
const field = () => screen.getByRole<HTMLInputElement>('textbox');
/** Root-level function "slots" should have a JSDoc comment */
const slots = () =>
  Array.from(document.querySelectorAll('[data-slot=input-otp-slot]'), slot => slot.textContent);

describe('InputOTP', () => {
  it('is one named field that draws a slot per digit', () => {
    render(<InputOTP label='Enter OTP' length={4} defaultValue='12' />);

    expect(screen.getAllByRole('textbox')).toHaveLength(1);
    expect(screen.getByRole('textbox', { name: 'Enter OTP' })).toHaveValue('12');
    expect(slots()).toEqual(['1', '2', '-', '-']);
    expect(field()).toHaveAttribute('autocomplete', 'one-time-code');
  });

  it('takes digits only, up to its length, and completes once', async () => {
    const onValueChange = vi.fn();
    const onComplete = vi.fn();
    render(
      <InputOTP
        aria-label='OTP'
        length={4}
        onValueChange={onValueChange}
        onComplete={onComplete}
      />,
    );
    await userEvent.type(field(), '1a2345');

    expect(field()).toHaveValue('1234');
    expect(onValueChange).toHaveBeenCalledTimes(4);
    expect(onComplete).toHaveBeenCalledExactlyOnceWith('1234');
  });

  it('accepts a pasted code with spaces', async () => {
    const onComplete = vi.fn();
    render(<InputOTP aria-label='OTP' onComplete={onComplete} />);
    await userEvent.click(field());
    await userEvent.paste('123 456');

    expect(onComplete).toHaveBeenCalledWith('123456');
  });

  it('marks the next slot while focused, and none after', async () => {
    render(<InputOTP aria-label='OTP' length={4} defaultValue='12' />);
    const active = () =>
      Array.from(document.querySelectorAll('[data-slot=input-otp-slot]')).findIndex(slot =>
        slot.hasAttribute('data-active'),
      );

    expect(active()).toBe(-1);
    await userEvent.click(field());
    expect(active()).toBe(2);
    await userEvent.keyboard('{Backspace}');
    expect(active()).toBe(1);
    await userEvent.keyboard('234');
    expect(active()).toBe(3);
    await userEvent.tab();
    expect(active()).toBe(-1);
  });

  it('shows the selection Tab makes, which typing replaces', async () => {
    render(<InputOTP aria-label='OTP' length={4} defaultValue='12' />);
    await userEvent.tab();
    fireEvent.select(field());
    const active = document.querySelector('[data-active]');

    expect(active).toHaveTextContent('1');
    await userEvent.keyboard('9');
    expect(slots()[0]).toBe('9');
    expect(field()).toHaveValue('9');
  });

  it('keeps the caret at the end', () => {
    render(<InputOTP aria-label='OTP' defaultValue='123' />);
    field().focus();
    field().setSelectionRange(1, 1);
    fireEvent.select(field());

    expect(field().selectionStart).toBe(3);
  });

  it('links the help text and marks an error invalid', () => {
    render(<InputOTP label='OTP' status='error' helpText='Attempt 2 of 3' />);

    expect(field()).toBeInvalid();
    expect(field()).toHaveAccessibleDescription('Attempt 2 of 3');
  });

  it('is disabled while locked', () => {
    render(<InputOTP label='OTP' helpText='Locked for 28:43' locked />);

    expect(field()).toBeDisabled();
  });

  it('submits as one value and is invalid until full', async () => {
    render(
      <form data-testid='form'>
        <InputOTP aria-label='OTP' name='otp' length={4} defaultValue='123' required />
      </form>,
    );

    expect(field().checkValidity()).toBe(false);
    await userEvent.type(field(), '4');
    expect(field().checkValidity()).toBe(true);
    expect(screen.getByTestId('form')).toHaveFormValues({ otp: '1234' });
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <>
        <InputOTP label='OTP' helpText='Not received?' action={<InputOTPResend />} />
        <InputOTP label='Second OTP' status='error' helpText='Wrong code' />
        <InputOTP label='Third OTP' helpText='Locked' locked />
      </>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('InputOTPCountdown and InputOTPResend', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });
  const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));

  it('counts down and completes once', () => {
    const onComplete = vi.fn();
    render(<InputOTPCountdown seconds={83} prefix='Locked for' onComplete={onComplete} />);

    expect(screen.getByRole('timer')).toHaveTextContent('Locked for 01:23');
    advance(3000);
    expect(screen.getByRole('timer')).toHaveTextContent('Locked for 01:20');
    advance(200_000);
    expect(screen.getByRole('timer')).toHaveTextContent('00:00');
    expect(onComplete).toHaveBeenCalledOnce();
  });

  it('offers a resend after the wait, then waits again', () => {
    const onResend = vi.fn();
    render(<InputOTPResend seconds={5} onResend={onResend} />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    advance(5000);
    fireEvent.click(screen.getByRole('button', { name: 'Resend OTP' }));

    expect(onResend).toHaveBeenCalledOnce();
    expect(screen.getByRole('timer')).toHaveTextContent('Resend in 00:05');
  });
});
