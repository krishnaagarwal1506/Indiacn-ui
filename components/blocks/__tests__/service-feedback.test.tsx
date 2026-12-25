import { act, fireEvent, render, screen } from '@testing-library/react';
import { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { ServiceFeedback } from '@/components/blocks/service-feedback/service-feedback';
import {
  ServiceFeedbackCompleted,
  ServiceFeedbackRatingDetails,
  ServiceFeedbackSubmitted,
} from '@/components/examples/blocks/service-feedback-demo';

type TProps = ComponentProps<typeof ServiceFeedback>;

/** Handler that does nothing. */
const noop = () => undefined;

/** Renders the block with sample props, plus overrides. */
const renderFeedback = (props: Partial<TProps> = {}) =>
  render(
    <ServiceFeedback
      header={null}
      document={{ name: 'a.pdf', note: '28 KB', viewHref: '#v', downloadHref: '#d' }}
      onSubmit={noop}
      onClose={noop}
      {...props}
    />,
  );
/** Clicks a control by its accessible name and waits for updates. */
const click = async (role: 'button' | 'radio', name: string) => {
  await act(async () => fireEvent.click(screen.getByRole(role, { name })));
};

describe('ServiceFeedback', () => {
  it('saves to DigiLocker once', async () => {
    const onSaveToDigiLocker = vi.fn();
    renderFeedback({ onSaveToDigiLocker });
    await click('button', 'Save to DigiLocker');
    expect(screen.getByRole('status')).toHaveTextContent('a.pdf is now in your DigiLocker.');
    await click('button', 'Saved to DigiLocker');

    expect(onSaveToDigiLocker).toHaveBeenCalledOnce();
  });

  it('goes from completed to rating to submitted', async () => {
    const onSubmit = vi.fn();
    const onClose = vi.fn();
    renderFeedback({ onSubmit, onClose });
    await click('button', 'Rate this service');
    expect(screen.getByRole('heading', { name: 'Rate your experience' })).toHaveFocus();
    expect(screen.queryByLabelText(/Your comments/)).not.toBeInTheDocument();
    await click('radio', 'Satisfied');
    expect(screen.getByText('Satisfied, 4 of 5')).toBeInTheDocument();
    await click('button', 'Speed');
    fireEvent.change(screen.getByLabelText(/Your comments/), { target: { value: ' Good ' } });
    await click('button', 'Submit');

    expect(onSubmit).toHaveBeenCalledWith({ rating: 4, improvements: ['Speed'], comment: 'Good' });
    expect(screen.getByRole('heading', { name: 'Feedback submitted' })).toHaveFocus();
    await click('button', 'Close');
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('asks for a rating before it submits', async () => {
    const onSubmit = vi.fn();
    renderFeedback({ defaultStep: 'rating', onSubmit });
    await click('button', 'Submit');

    expect(screen.getByRole('status')).toHaveTextContent('Choose a rating.');
    expect(screen.getByRole('radio', { name: 'Very dissatisfied' })).toHaveFocus();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('keeps the answers when the server returns an error', async () => {
    const onSubmit = async () => ({ error: 'Try again later.' });
    renderFeedback({ defaultStep: 'rating', defaultRating: 2, onSubmit });
    await click('button', 'Submit');

    expect(screen.getByRole('alert')).toHaveTextContent('Try again later.');
    expect(screen.getByRole('radio', { name: 'Dissatisfied' })).toBeChecked();
  });

  it.each([
    ['completed', ServiceFeedbackCompleted],
    ['rating', ServiceFeedbackRatingDetails],
    ['submitted', ServiceFeedbackSubmitted],
  ])('has no accessibility violations on the %s screen', async (_name, Screen) => {
    const { container } = render(<Screen />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
