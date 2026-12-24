import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import {
  AuthLockoutEntry,
  AuthLockoutFinalAttempt,
  AuthLockoutFirstAttempt,
  AuthLockoutLocked,
  AuthLockoutSuspicious,
  AuthLockoutUnlocked,
} from '@/components/examples/blocks/auth-lockout-demo';

describe('AuthLockout', () => {
  it('counts the first attempt', () => {
    render(<AuthLockoutFirstAttempt />);
    expect(
      screen.getByText('Attempt 1 of 3. 2 attempts left before a 30-minute lockout.'),
    ).toBeInTheDocument();
  });

  it('locks after the final attempt', async () => {
    render(<AuthLockoutFinalAttempt />);
    expect(screen.getByText(/This is your last attempt/)).toBeInTheDocument();
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '000000' } });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Verify OTP' }));
    });
    expect(screen.getByRole('heading', { name: 'Too many incorrect attempts' })).toHaveFocus();
  });

  it('says why an extra check was added', () => {
    render(<AuthLockoutSuspicious />);
    expect(screen.getByText('Suspicious activity detected')).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it.each([
    ['entry', AuthLockoutEntry],
    ['first attempt', AuthLockoutFirstAttempt],
    ['final attempt', AuthLockoutFinalAttempt],
    ['locked', AuthLockoutLocked],
    ['unlocked', AuthLockoutUnlocked],
    ['suspicious', AuthLockoutSuspicious],
  ])('has no accessibility violations: %s', async (_name, Screen) => {
    render(<Screen />);
    // The header has its own tests in portal-shell.
    expect(await axe(document.getElementById('main')!)).toHaveNoViolations();
  });
});
