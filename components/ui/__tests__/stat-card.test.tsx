import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { StatCardDefault, StatCardLink, StatCardTrend } from '@/components/examples/stat-card-demo';
import { StatCard } from '@/components/ui/stat-card';

describe('StatCard', () => {
  it('shows the value and the label in a named group', () => {
    render(<StatCardDefault />);
    const group = screen.getByRole('group', { name: 'Your applications' });

    expect(within(group).getByText('Completed')).toBeInTheDocument();
    expect(within(group).getByText('5')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('reads out the reason for the attention mark only when one is given', () => {
    const { rerender } = render(<StatCard value={7} label='Late' attention='Needs attention' />);
    expect(screen.getByRole('img', { name: 'Needs attention' })).toBeInTheDocument();

    rerender(<StatCard value={7} label='Needs attention' attention />);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('is one link named by the value and the label', () => {
    render(<StatCard value={3} label='Pending tasks' href='/tasks' />);

    expect(screen.getByRole('link', { name: '3 Pending tasks' })).toHaveAttribute('href', '/tasks');
  });

  it('says the trend in text', () => {
    render(<StatCardTrend />);

    expect(screen.getByText('3 more than last week')).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <>
        <StatCardTrend />
        <StatCardLink />
      </>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
