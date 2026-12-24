import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  PaymentSummaryDefault,
  PaymentSummaryFailed,
  PaymentSummaryReceipt,
  PaymentSummaryWaived,
} from '@/components/examples/payment-summary-demo';
import {
  formatRupees,
  PaymentSummary,
  PaymentSummaryLine,
  PaymentSummaryTotal,
} from '@/components/ui/payment-summary';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('PaymentSummary', () => {
  it('writes rupees the Indian way', () => {
    expect(formatRupees(125000)).toBe('₹1,25,000.00');
    expect(formatRupees(-41.3)).toBe('-₹41.30');
  });

  it('is a named section with a value for each label', () => {
    render(<PaymentSummaryDefault />);

    expect(
      screen.getByRole('region', { name: 'Income Certificate Application' }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('term').map(node => node.textContent)).toEqual([
      'Application fee',
      'Processing charge',
      'GST (18%)',
      'Total',
    ]);
    expect(screen.getAllByRole('definition').at(-1)).toHaveTextContent('₹41.30');
  });

  it('strikes through a replaced amount and says it in words', () => {
    render(
      <PaymentSummary>
        <PaymentSummaryLine label='Fee' amount={0} originalAmount={30} />
        <PaymentSummaryTotal amount={0} originalAmount={0} />
      </PaymentSummary>,
    );
    const [fee, total] = screen.getAllByRole('definition');

    expect(fee.querySelector('del')).toHaveTextContent('₹30.00');
    expect(fee).toHaveTextContent('Was ₹30.00₹0.00');
    expect(total.querySelector('del')).toBeNull();
  });

  it('copies a reference and announces it', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    render(<PaymentSummaryReceipt />);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copy transaction ID' }));
    });
    expect(writeText).toHaveBeenCalledWith('PG2026MH04127TX');
    expect(screen.getByRole('status')).toHaveTextContent('Copied');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <>
        <PaymentSummaryDefault />
        <PaymentSummaryWaived />
        <PaymentSummaryReceipt />
        <PaymentSummaryFailed />
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
