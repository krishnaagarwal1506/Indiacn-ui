import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  GrievanceTracker,
  type IGrievanceTrackerProps,
} from '@/components/blocks/grievance-tracker/grievance-tracker';
import {
  GrievanceTrackerEscalation,
  GrievanceTrackerFeedback,
  GrievanceTrackerOfficer,
  GrievanceTrackerOverview,
  GrievanceTrackerReopen,
  GrievanceTrackerReopened,
  GrievanceTrackerTimeline,
} from '@/components/examples/blocks/grievance-tracker-demo';

const GRIEVANCE = {
  title: 'Delay in certificate',
  id: 'GRV-1',
  category: 'Certificates',
  lodgedOn: '2 Apr 2026',
  against: 'Revenue Department',
  currentStage: 'District Officer',
};

/** Renders a tracker without the portal header. */
const renderTracker = (props: Partial<IGrievanceTrackerProps> = {}) =>
  render(
    <GrievanceTracker
      header={null}
      grievance={GRIEVANCE}
      status='resolved'
      stages={[{ title: 'Lodged', date: '2 Apr 2026', status: 'completed' }]}
      reopenReasons={['Not resolved', 'Other']}
      {...props}
    />,
  );

describe('GrievanceTracker', () => {
  it('shows only the tabs that have data', () => {
    renderTracker({ status: 'in-progress' });

    expect(screen.getAllByRole('tab').map(tab => tab.textContent)).toEqual([
      'Overview',
      'Timeline',
    ]);
  });

  it('moves between the tabs', async () => {
    render(<GrievanceTrackerOverview />);
    expect(screen.getByText('Certificate issuance')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('tab', { name: 'Escalation' }));
    expect(screen.getByRole('list', { name: 'Escalation path' })).toBeInTheDocument();
    expect(screen.getByText('Level 1 · District Grievance Officer')).toBeInTheDocument();
  });

  it('ignores a view that does not fit the status', () => {
    renderTracker({ status: 'in-progress', initialView: 'reopen', onReopen: vi.fn() });

    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true');
  });

  it('sends the rating with a satisfied answer and thanks the person', async () => {
    const onSatisfied = vi.fn();
    renderTracker({ onSatisfied });

    expect(screen.queryByRole('button', { name: 'No, reopen' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: 'Satisfied' }));
    fireEvent.click(screen.getByRole('button', { name: 'Yes, satisfied' }));
    const heading = await screen.findByRole('heading', { name: 'Thank you for your feedback' });

    expect(onSatisfied).toHaveBeenCalledWith({ rating: 4 });
    await waitFor(() => expect(heading).toHaveFocus());
  });

  it('needs a reason to reopen, then sends it', async () => {
    const onReopen = vi.fn().mockResolvedValue(undefined);
    renderTracker({ onReopen });

    fireEvent.click(screen.getByRole('button', { name: 'No, reopen' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();

    fireEvent.click(screen.getByRole('button', { name: 'Confirm reopen' }));
    const reason = screen.getByRole('combobox', { name: /Reason for reopening/ });
    expect(reason).toHaveFocus();
    expect(reason).toHaveAccessibleDescription('Choose a reason.');
    expect(onReopen).not.toHaveBeenCalled();

    fireEvent.change(reason, { target: { value: 'Not resolved' } });
    fireEvent.change(screen.getByRole('textbox'), { target: { value: ' Wrong name ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm reopen' }));
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Grievance reopened' })).toHaveFocus(),
    );
    expect(onReopen).toHaveBeenCalledWith({
      reason: 'Not resolved',
      remarks: 'Wrong name',
      rating: null,
    });
  });

  it('keeps the form and shows the error when reopening fails', async () => {
    renderTracker({
      initialView: 'reopen',
      onReopen: vi.fn().mockResolvedValue({ error: 'The 30 days are over.' }),
    });
    const reason = screen.getByRole('combobox');

    fireEvent.change(reason, { target: { value: 'Other' } });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm reopen' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('The 30 days are over.');
    expect(reason).toHaveValue('Other');
  });

  it('goes back to the grievance on cancel', () => {
    renderTracker({ initialView: 'reopen', onReopen: vi.fn() });
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(screen.getByRole('heading', { level: 1, name: GRIEVANCE.title })).toHaveFocus();
  });

  it.each([
    ['overview', GrievanceTrackerOverview],
    ['timeline', GrievanceTrackerTimeline],
    ['officer', GrievanceTrackerOfficer],
    ['escalation', GrievanceTrackerEscalation],
    ['feedback', GrievanceTrackerFeedback],
    ['reopen', GrievanceTrackerReopen],
    ['reopened', GrievanceTrackerReopened],
  ])('has no accessibility violations on %s', async (_, Screen) => {
    const { container } = render(<Screen />);

    // The portal header has its own test, and leaving it out keeps this fast.
    expect(await axe(container.querySelector('main')!)).toHaveNoViolations();
  });
});
