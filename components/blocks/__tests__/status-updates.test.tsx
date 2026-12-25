import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { StatusUpdates } from '@/components/blocks/status-updates/status-updates';
import {
  StatusUpdatesInApp,
  StatusUpdatesOffline,
  StatusUpdatesReconnecting,
} from '@/components/examples/blocks/status-updates-demo';

const PROPS = {
  serviceName: 'Income Certificate',
  applicationId: 'INC-1',
  lastUpdated: '9:03 AM',
  steps: [{ title: 'Submitted', date: '7 Apr', status: 'active' as const }],
};

/** Presses the refresh button. */
const clickRefresh = () => fireEvent.click(screen.getByRole('button', { name: 'Refresh status' }));

describe('StatusUpdates', () => {
  it('shows the application and marks the current step', () => {
    render(<StatusUpdates {...PROPS} connection='live' />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Income Certificate');
    expect(screen.getByText('Live updates on')).toBeInTheDocument();
    expect(screen.getByRole('listitem')).toHaveAttribute('aria-current', 'step');
  });

  it('announces a new update in an existing live region without moving focus', () => {
    const { rerender } = render(<StatusUpdates {...PROPS} connection='live' />);
    const regions = screen.getAllByRole('status');

    rerender(
      <StatusUpdates {...PROPS} connection='live' update={{ id: '1', title: 'Under review' }} />,
    );
    expect(regions.at(-1)).toHaveTextContent('Under review');
    expect(document.body).toHaveFocus();
  });

  it('shows the next update after one is closed', () => {
    const onUpdateDismiss = vi.fn();
    const renderUpdate = (id: string, title: string) => (
      <StatusUpdates
        {...PROPS}
        connection='live'
        update={{ id, title }}
        onUpdateDismiss={onUpdateDismiss}
      />
    );
    const { rerender } = render(renderUpdate('1', 'Under review'));

    fireEvent.click(screen.getByRole('button', { name: 'Close status update' }));
    expect(onUpdateDismiss).toHaveBeenCalledWith('1');
    expect(screen.queryByText('Under review')).not.toBeInTheDocument();
    rerender(renderUpdate('2', 'Approved'));
    expect(screen.getByText('Approved')).toBeInTheDocument();
  });

  it('refreshes once at a time and shows the error', async () => {
    let finish: (result: { error: string }) => void = () => undefined;
    const onRefresh = vi.fn(() => new Promise<{ error: string }>(resolve => (finish = resolve)));
    render(<StatusUpdates {...PROPS} connection='offline' onRefresh={onRefresh} />);

    clickRefresh();
    clickRefresh();
    expect(onRefresh).toHaveBeenCalledOnce();
    await act(async () => finish({ error: 'The server is busy.' }));
    expect(screen.getByText('The server is busy.')).toBeInTheDocument();
  });

  it('removes the prompt once the connection is back', async () => {
    render(<StatusUpdatesOffline />);

    await act(async () => clickRefresh());
    expect(screen.queryByText('This page may be out of date')).not.toBeInTheDocument();
    expect(screen.getByText('Live updates on')).toBeInTheDocument();
  });

  it('has no accessibility violations with an update', async () => {
    render(<StatusUpdatesInApp />);

    expect(await axe(screen.getByRole('main'))).toHaveNoViolations();
  });

  it('has no accessibility violations while reconnecting', async () => {
    render(<StatusUpdatesReconnecting />);

    expect(await axe(screen.getByRole('main'))).toHaveNoViolations();
  });

  it('has no accessibility violations when offline', async () => {
    render(<StatusUpdatesOffline />);

    expect(await axe(screen.getByRole('main'))).toHaveNoViolations();
  });
});
