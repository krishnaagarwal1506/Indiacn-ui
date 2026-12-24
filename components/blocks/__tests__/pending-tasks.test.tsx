import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import {
  PendingTasksDefault,
  PendingTasksEmpty,
} from '@/components/examples/blocks/pending-tasks-demo';

describe('PendingTasks', () => {
  it('counts what needs attention and warns about overdue tasks', () => {
    render(<PendingTasksDefault />);

    expect(screen.getByText('3 tasks need your attention')).toBeInTheDocument();
    expect(screen.getByText('1 task is overdue')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByText('1 task is overdue')).not.toBeInTheDocument();
  });

  it('names each action after its task', () => {
    render(<PendingTasksDefault />);

    expect(screen.getByRole('link', { name: 'Pay now: Pay application fee' })).toHaveAttribute(
      'href',
      '#pay',
    );
  });

  it('puts finished tasks in their own list', () => {
    render(<PendingTasksDefault />);

    expect(screen.getByRole('list', { name: 'Your tasks' })).not.toHaveTextContent('e-KYC');
    expect(screen.getByRole('list', { name: 'Completed today' })).toHaveTextContent('e-KYC');
  });

  it('filters, and goes back to all tasks', () => {
    render(<PendingTasksDefault />);
    fireEvent.click(screen.getByRole('radio', { name: /Rejected/ }));
    expect(screen.getByRole('status')).toHaveTextContent('Showing 0 of 4 tasks');

    fireEvent.click(screen.getByRole('button', { name: 'Show all tasks' }));
    expect(screen.getByRole('status')).toHaveTextContent('Showing 4 of 4 tasks');
    expect(screen.getByRole('status')).toHaveFocus();
  });

  it('has no accessibility violations by default', async () => {
    render(<PendingTasksDefault />);
    expect(await axe(document.getElementById('main')!)).toHaveNoViolations();
  });

  it('says when nothing is left, without accessibility violations', async () => {
    render(<PendingTasksEmpty />);
    expect(screen.getByRole('heading', { name: 'No pending tasks' })).toBeInTheDocument();
    expect(await axe(document.getElementById('main')!)).toHaveNoViolations();
  });
});
