import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { SignUp } from '@/components/blocks/sign-up/sign-up';
import {
  SignUpMobile,
  SignUpOtp,
  SignUpPassword,
  SignUpProfile,
  SignUpSuccess,
} from '@/components/examples/blocks/sign-up-demo';

const CATEGORIES = [{ value: 'general', label: 'General' }];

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
const setup = (props: Partial<Parameters<typeof SignUp>[0]> = {}) => {
  const accept = async () => ({ ok: true }) as const;
  const onCreateAccount = vi.fn().mockResolvedValue({ ok: true });
  render(
    <SignUp
      header={null}
      onSendOtp={accept}
      onVerifyOtp={accept}
      onResendOtp={accept}
      onCreateAccount={onCreateAccount}
      categories={CATEGORIES}
      {...props}
    />,
  );
  return { onCreateAccount };
};

describe('SignUp', () => {
  it('verifies the mobile number and does not ask for it again', async () => {
    setup();
    fill(/Mobile number/, '9876500000');
    await press('Send OTP');
    fill(/6-digit OTP/, '123456');
    await press('Verify OTP');

    expect(screen.getByRole('heading', { name: 'Complete your profile' })).toHaveFocus();
    expect(screen.getByText(/\+91 98765 XXXXX is verified/)).toBeInTheDocument();
  });

  it('creates the account with everything that was entered', async () => {
    const { onCreateAccount } = setup({ initialStep: 'profile', initialMobile: '9876500000' });
    fill(/Full name/, 'Asha Rao');
    fill(/Category/, 'general');
    await press('Continue');
    fill(/^Password/, 'Str0ng@pass');
    fill(/Confirm password/, 'Str0ng@pass');
    await press('Create account');

    expect(onCreateAccount).toHaveBeenCalledExactlyOnceWith({
      mobile: '9876500000',
      name: 'Asha Rao',
      email: '',
      category: 'general',
      password: 'Str0ng@pass',
    });
    expect(screen.getByRole('heading', { name: 'Account created' })).toHaveFocus();
    expect(screen.getByText('Welcome, Asha Rao')).toBeInTheDocument();
  });

  it('marks the wrong profile fields and goes to the first', async () => {
    setup({ initialStep: 'profile' });
    fill(/Email address/, 'asha');
    await press('Continue');

    expect(screen.getByLabelText(/Full name/)).toHaveFocus();
    expect(screen.getByLabelText(/Email address/)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText(/Category/)).toHaveAccessibleDescription('Choose a category');
  });

  it('checks the password rules and the confirmation', async () => {
    const { onCreateAccount } = setup({ initialStep: 'password' });
    fill(/^Password/, 'short');
    fill(/Confirm password/, 'other');
    await press('Create account');
    expect(screen.getByLabelText(/^Password/, { selector: 'input' })).toHaveFocus();

    fill(/^Password/, 'Str0ng@pass');
    expect(screen.getByText('One number')).toHaveTextContent('(done)');
    await press('Create account');
    expect(screen.getByLabelText(/Confirm password/)).toHaveFocus();
    expect(onCreateAccount).not.toHaveBeenCalled();
  });

  it('keeps the profile when going back from the password', async () => {
    setup({ initialStep: 'profile' });
    fill(/Full name/, 'Asha Rao');
    fill(/Category/, 'general');
    await press('Continue');
    await press('Back');
    expect(screen.getByLabelText(/Full name/)).toHaveValue('Asha Rao');
  });

  it.each([
    ['mobile', SignUpMobile],
    ['otp', SignUpOtp],
    ['profile', SignUpProfile],
    ['password', SignUpPassword],
    ['success', SignUpSuccess],
  ])('has no accessibility violations: %s', async (_name, Screen) => {
    render(<Screen />);
    // The header has its own tests in portal-shell.
    expect(await axe(document.getElementById('main')!)).toHaveNoViolations();
  });
});
