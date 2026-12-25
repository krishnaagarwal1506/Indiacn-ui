import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { SubmissionAcknowledgement } from '@/components/blocks/submission-acknowledgement/submission-acknowledgement';
import {
  SubmissionAcknowledgementError,
  SubmissionAcknowledgementQueued,
  SubmissionAcknowledgementSuccess,
} from '@/components/examples/blocks/submission-acknowledgement-demo';

describe('SubmissionAcknowledgement', () => {
  it('copies the reference number and says so', async () => {
    const user = userEvent.setup();
    render(
      <SubmissionAcknowledgement
        header={null}
        status='success'
        reference='INC-1'
        servicesHref='#services'
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Copy reference number' }));

    expect(await navigator.clipboard.readText()).toBe('INC-1');
    expect(screen.getByRole('status')).toHaveTextContent('Reference number copied.');
  });

  it('says what to do when copying fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('denied'));
    render(
      <SubmissionAcknowledgement
        header={null}
        status='success'
        reference='INC-1'
        servicesHref='#services'
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Copy reference number' }));

    expect(await screen.findByText(/Could not copy/)).toBeInTheDocument();
  });

  it('shows no reference or download when nothing was submitted', () => {
    render(<SubmissionAcknowledgementError />);

    expect(screen.queryByText('INC-2026-MH-04127')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Download/ })).not.toBeInTheDocument();
  });

  it('retries once at a time and shows the message', async () => {
    let finish: (message: string) => void = () => undefined;
    const onRetry = vi.fn(() => new Promise<string>(resolve => (finish = resolve)));
    render(
      <SubmissionAcknowledgement
        header={null}
        status='error'
        servicesHref='#services'
        onRetry={onRetry}
      />,
    );
    const retry = screen.getByRole('button', { name: 'Retry submission' });

    fireEvent.click(retry);
    fireEvent.click(retry);
    expect(onRetry).toHaveBeenCalledTimes(1);

    finish('Still offline.');
    expect(await screen.findByRole('alert')).toHaveTextContent('Still offline.');
  });

  it('moves focus to the heading when the status changes', () => {
    const { rerender } = render(
      <SubmissionAcknowledgement header={null} status='queued' servicesHref='#services' />,
    );
    expect(screen.getByRole('heading', { level: 1 })).not.toHaveFocus();

    rerender(<SubmissionAcknowledgement header={null} status='success' servicesHref='#services' />);

    expect(screen.getByRole('heading', { name: 'Application submitted' })).toHaveFocus();
  });

  it.each([
    ['success', SubmissionAcknowledgementSuccess],
    ['queued', SubmissionAcknowledgementQueued],
    ['error', SubmissionAcknowledgementError],
  ])('%s has no axe violations', async (_name, Screen) => {
    const { container } = render(<Screen />);
    // The header has its own tests.
    expect(await axe(container.querySelector('main')!)).toHaveNoViolations();
  });
});
