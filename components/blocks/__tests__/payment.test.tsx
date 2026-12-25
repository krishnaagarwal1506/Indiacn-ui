import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { Payment } from '@/components/blocks/payment/payment';
import {
  PaymentDefault,
  PaymentFailure,
  PaymentMethod,
  PaymentRedirecting,
  PaymentSuccess,
  PaymentWaived,
} from '@/components/examples/blocks/payment-demo';

const BASE = {
  serviceName: 'Income Certificate',
  payee: 'Revenue Department',
  fees: [
    { label: 'Fee', amount: 0.1 },
    { label: 'GST', amount: 0.2 },
  ],
  methods: [
    { id: 'upi', label: 'UPI' },
    { id: 'card', label: 'Card' },
  ],
};
const FAILURE = {
  message: 'No amount was deducted.',
  reason: 'Bank declined',
  amount: 0.3,
  methodId: 'upi',
  attemptedAt: '12 Apr 2026',
};

/** Clicks a button by name. */
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

describe('Payment', () => {
  it('adds up the fees and moves focus to the method step', () => {
    render(<Payment {...BASE} onPay={vi.fn()} />);
    expect(screen.getAllByRole('definition').at(-1)).toHaveTextContent('₹0.30');

    click('Continue to payment');
    expect(screen.getByRole('heading', { level: 1, name: 'Choose payment method' })).toHaveFocus();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('asks for a method before it pays', () => {
    const onPay = vi.fn();
    render(<Payment {...BASE} initialStep='method' onPay={onPay} />);
    click('Pay ₹0.30');

    expect(onPay).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('Select a payment method.');
    expect(screen.getByRole('radio', { name: 'UPI' })).toHaveFocus();
  });

  it('holds the dialog while the browser goes to the gateway', async () => {
    const onPay = vi.fn().mockResolvedValue(undefined);
    render(<Payment {...BASE} initialStep='method' onPay={onPay} />);
    fireEvent.click(screen.getByRole('radio', { name: 'Card' }));
    await act(async () => click('Pay ₹0.30'));

    expect(onPay).toHaveBeenCalledWith('card');
    const dialog = screen.getByRole('dialog', { name: 'Redirecting' });
    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(dialog).toBeInTheDocument();
  });

  it('closes the dialog when the page comes back from the history', () => {
    render(<Payment {...BASE} initialStep='redirecting' onPay={vi.fn()} />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    const event = new Event('pageshow');
    Object.defineProperty(event, 'persisted', { value: true });
    act(() => {
      window.dispatchEvent(event);
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('retries with the same method, and shows why it could not start', async () => {
    const onPay = vi.fn().mockResolvedValue('The gateway is down.');
    render(<Payment {...BASE} failure={FAILURE} onPay={onPay} />);
    await act(async () => click('Try again with UPI'));

    expect(onPay).toHaveBeenCalledWith('upi');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('The gateway is down.');
    click('Try a different method');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Choose payment method');
    expect(screen.getByRole('alert')).toBeEmptyDOMElement();
  });

  it('shows the waiver and lets the citizen go on without paying', async () => {
    const onContinue = vi.fn();
    render(
      <Payment
        {...BASE}
        waiverReason='You are eligible.'
        onPay={vi.fn()}
        onContinueWithoutPayment={onContinue}
      />,
    );
    expect(screen.getByText('Waiver applied').closest('div')).toHaveTextContent('-₹0.30');
    expect(screen.getAllByRole('definition').at(-1)).toHaveTextContent('Was ₹0.30₹0.00');
    await act(async () => click('Proceed without payment'));
    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['summary', PaymentDefault],
    ['method', PaymentMethod],
    ['redirecting', PaymentRedirecting],
    ['success', PaymentSuccess],
    ['failure', PaymentFailure],
    ['waived', PaymentWaived],
  ])('has no accessibility violations: %s', async (_name, Screen) => {
    const { baseElement } = render(<Screen />);
    expect(await axe(baseElement)).toHaveNoViolations();
  });
});
