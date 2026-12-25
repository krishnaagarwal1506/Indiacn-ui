import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  ApplicationTracker,
  type IApplicationTrackerProps,
} from '@/components/blocks/application-tracker/application-tracker';
import {
  ApplicationTrackerActionNeeded,
  ApplicationTrackerApproved,
  ApplicationTrackerDelayed,
  ApplicationTrackerRejected,
  ApplicationTrackerUnderReview,
} from '@/components/examples/blocks/application-tracker-demo';

/** Renders a tracker without the portal header. */
const renderTracker = (props: Partial<IApplicationTrackerProps> = {}) =>
  render(
    <ApplicationTracker
      header={null}
      serviceName='Income Certificate'
      applicationId='INC-1'
      status='approved'
      stages={[{ title: 'Submitted', date: '7 Apr 2026', status: 'completed' }]}
      {...props}
    />,
  );

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ApplicationTracker', () => {
  it('shows the state and marks the current stage', () => {
    render(<ApplicationTrackerUnderReview />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Income Certificate');
    expect(screen.getByText('Under review')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: '11 days left' })).toBeInTheDocument();
    expect(
      screen.getAllByRole('listitem').filter(item => item.getAttribute('aria-current') === 'step'),
    ).toHaveLength(1);
  });

  it('never has a button while under review', () => {
    renderTracker({ status: 'under-review', onAction: vi.fn() });

    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Copy Application ID' })).toBeInTheDocument();
  });

  it('blocks a second click while the action runs', async () => {
    let finish = () => {};
    const onAction = vi.fn(() => new Promise<void>(resolve => (finish = resolve)));
    renderTracker({ onAction });
    const button = screen.getByRole('button', { name: 'Download certificate' });

    fireEvent.click(button);
    fireEvent.click(button);
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onAction).toHaveBeenCalledWith('approved');
    expect(button).toHaveAttribute('aria-busy', 'true');

    await act(async () => finish());
    expect(button).not.toHaveAttribute('aria-busy', 'true');
  });

  it('shows a returned error and a thrown one', async () => {
    const onAction = vi
      .fn()
      .mockResolvedValueOnce({ error: 'The file is not ready.' })
      .mockRejectedValueOnce(new Error('network'));
    renderTracker({ onAction });
    const button = screen.getByRole('button', { name: 'Download certificate' });

    fireEvent.click(button);
    expect(await screen.findByRole('alert')).toHaveTextContent('The file is not ready.');
    fireEvent.click(button);
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong'),
    );
  });

  it('copies the number, and says when it cannot', async () => {
    const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error());
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
    renderTracker();
    const button = screen.getByRole('button', { name: 'Copy Application ID' });

    fireEvent.click(button);
    expect(await screen.findByText('Copied')).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledWith('INC-1');
    fireEvent.click(button);
    expect(await screen.findByText(/Could not copy/)).toBeInTheDocument();
  });

  it('gives the reason, the steps and a contact link after a rejection', () => {
    render(<ApplicationTrackerRejected />);

    expect(screen.getByText('Why was this rejected?')).toBeInTheDocument();
    expect(screen.getByText('Reapply with the new document').tagName).toBe('LI');
    expect(screen.getByRole('link', { name: 'Contact district office' })).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it.each([
    ['under review', ApplicationTrackerUnderReview],
    ['action needed', ApplicationTrackerActionNeeded],
    ['rejected', ApplicationTrackerRejected],
    ['delayed', ApplicationTrackerDelayed],
    ['approved', ApplicationTrackerApproved],
  ])('has no accessibility violations when %s', async (_, Screen) => {
    const { container } = render(<Screen />);

    // The portal header has its own test, and leaving it out keeps this fast.
    expect(await axe(container.querySelector('main')!)).toHaveNoViolations();
  });
});
