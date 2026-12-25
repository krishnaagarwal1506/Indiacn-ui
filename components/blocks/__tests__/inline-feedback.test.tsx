import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { AadhaarFeedback } from '@/components/blocks/inline-feedback/aadhaar-feedback';
import { CategoryFeedback } from '@/components/blocks/inline-feedback/category-feedback';
import { DocumentVerification } from '@/components/blocks/inline-feedback/document-verification';
import { IncomeFeedback } from '@/components/blocks/inline-feedback/income-feedback';
import { MobileFeedback } from '@/components/blocks/inline-feedback/mobile-feedback';
import {
  InlineFeedbackAadhaar,
  InlineFeedbackCategory,
  InlineFeedbackIncome,
  InlineFeedbackMobile,
  InlineFeedbackOfficerNote,
  InlineFeedbackVerificationFailed,
} from '@/components/examples/blocks/inline-feedback-demo';

/** The sample the input-aadhaar tests use. */
const TEST_AADHAAR = '234123412346';

/** Clicks a control by its accessible name and waits for updates. */
const click = async (name: string) => {
  await act(async () => fireEvent.click(screen.getByRole('button', { name })));
};
/** Types into a field found by its label. */
const type = (name: RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(name), { target: { value } });

describe('IncomeFeedback', () => {
  it('confirms a valid amount, groups it on blur and submits a number', async () => {
    const onSubmit = vi.fn();
    render(<IncomeFeedback header={null} onSubmit={onSubmit} />);
    const input = screen.getByLabelText(/Annual income/);
    fireEvent.focus(input);
    type(/Annual income/, '₹120000');
    expect(screen.getByRole('status')).toHaveTextContent('Amount format looks correct: ₹1,20,000');
    expect(input).toHaveValue('120000');
    fireEvent.blur(input);
    expect(input).toHaveValue('1,20,000');
    await click('Continue');

    expect(onSubmit).toHaveBeenCalledWith(120000);
  });
});

describe('MobileFeedback', () => {
  it('waits for blur to show the error, and does not submit', async () => {
    const onSubmit = vi.fn();
    render(<MobileFeedback header={null} onSubmit={onSubmit} />);
    const input = screen.getByLabelText(/Mobile number/);
    type(/Mobile number/, '12345');
    expect(input).not.toBeInvalid();
    fireEvent.blur(input);
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription('Enter a valid 10-digit number');
    await click('Verify');

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('shows an error from the server until the number changes', async () => {
    const onSubmit = async () => ({ error: 'This number is already in use' });
    render(<MobileFeedback header={null} onSubmit={onSubmit} />);
    type(/Mobile number/, '9876543210');
    await click('Verify');
    expect(screen.getByRole('status')).toHaveTextContent('This number is already in use');
    type(/Mobile number/, '9876543211');

    expect(screen.getByRole('status')).toHaveTextContent('Enter 10 digits');
  });
});

describe('AadhaarFeedback', () => {
  it('masks a complete number and lets it be edited', async () => {
    const onSubmit = vi.fn();
    render(<AadhaarFeedback header={null} onSubmit={onSubmit} />);
    type(/Aadhaar number/, TEST_AADHAAR);
    fireEvent.blur(screen.getByLabelText(/^Aadhaar number/));
    expect(screen.getByLabelText(/^Aadhaar number/)).toHaveValue('XXXX XXXX 2346');
    await click('Continue');
    expect(onSubmit).toHaveBeenCalledWith(TEST_AADHAAR);
    await click('Show and edit Aadhaar number');

    expect(screen.getByLabelText(/^Aadhaar number/)).toHaveValue('2341 2341 2346');
    expect(screen.getByLabelText(/^Aadhaar number/)).toHaveFocus();
  });
});

describe('CategoryFeedback', () => {
  it('asks for a certificate only when the category needs one', async () => {
    const onSubmit = vi.fn();
    render(
      <CategoryFeedback
        header={null}
        categories={[
          { value: 'gen', label: 'General' },
          { value: 'sc', label: 'SC', certificate: 'caste certificate' },
        ]}
        onSubmit={onSubmit}
      />,
    );
    type(/Social category/, 'sc');
    expect(screen.getByText(/Upload your caste certificate/)).toBeInTheDocument();
    await click('Continue');
    expect(onSubmit).not.toHaveBeenCalled();
    type(/Social category/, 'gen');
    await click('Continue');

    expect(onSubmit).toHaveBeenCalledWith('gen');
  });
});

describe('DocumentVerification', () => {
  it('counts finished checks and reports the end', () => {
    const { rerender } = render(
      <DocumentVerification
        header={null}
        documentName='income certificate'
        checks={[
          { id: 'a', label: 'Size', status: 'passed' },
          { id: 'b', label: 'Clear', status: 'checking' },
        ]}
      />,
    );
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');
    expect(screen.getByText('Verifying')).toBeInTheDocument();
    rerender(
      <DocumentVerification
        header={null}
        documentName='income certificate'
        uploadHref='#upload'
        checks={[
          { id: 'a', label: 'Size', status: 'passed' },
          { id: 'b', label: 'Clear', status: 'failed', message: 'Too blurred.' },
        ]}
      />,
    );

    expect(screen.getByText('Action needed')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      '2 of 2 checks finished. A check has failed.',
    );
    expect(screen.getByRole('link', { name: 'Upload again' })).toHaveAttribute('href', '#upload');
  });
});

describe('inline feedback accessibility', () => {
  it.each([
    ['income', InlineFeedbackIncome],
    ['mobile', InlineFeedbackMobile],
    ['Aadhaar', InlineFeedbackAadhaar],
    ['category', InlineFeedbackCategory],
    ['officer note', InlineFeedbackOfficerNote],
    ['verification', InlineFeedbackVerificationFailed],
  ])('has no violations on the %s screen', async (_name, Screen) => {
    const { container } = render(<Screen />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
