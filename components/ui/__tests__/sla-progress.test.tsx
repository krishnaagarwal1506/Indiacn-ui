import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { SlaBadge, SlaCircle, SlaLinear } from '@/components/ui/sla-progress';

const STATUSES = ['default', 'warning', 'error', 'success', 'info', 'disabled'] as const;

describe('SlaCircle', () => {
  it('exposes a named progressbar and shows the time left', () => {
    render(<SlaCircle value={62} metric={8} label='Verification' />);

    const bar = screen.getByRole('progressbar', { name: 'Verification' });
    expect(bar).toHaveAttribute('aria-valuenow', '62');
    expect(screen.getByText('8')).toBeInTheDocument();
    expect(screen.getByText('days left')).toBeInTheDocument();
  });

  it('shows the caption, description and tag it is given', () => {
    render(
      <SlaCircle
        value={96}
        metric={1}
        metricLabel='day left'
        label='Approval'
        description='At risk'
        tag={<b>Tag</b>}
      />,
    );

    expect(screen.getByText('day left')).toBeInTheDocument();
    expect(screen.getByText('At risk')).toBeInTheDocument();
    expect(screen.getByText('Tag')).toBeInTheDocument();
  });
});

describe('SlaLinear', () => {
  it('exposes a named progressbar with its hint and percentage', () => {
    render(<SlaLinear title='Verification' value={40} hint='8 days left' />);

    expect(screen.getByRole('progressbar', { name: 'Verification' })).toHaveAttribute(
      'aria-valuenow',
      '40',
    );
    expect(screen.getByText('8 days left')).toBeInTheDocument();
    expect(screen.getByText('40%')).toHaveAttribute('aria-hidden', 'true');
  });

  it.each([
    [-5, '0'],
    [140, '100'],
    [33.4, '33'],
  ])('limits and rounds %s to %s', (value, expected) => {
    render(<SlaLinear title='A' value={value} />);

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', expected);
  });

  it('is square by default and round on request', () => {
    const { rerender } = render(<SlaLinear title='A' value={1} />);
    expect(screen.getByRole('progressbar')).toHaveClass('rounded-none');

    rerender(<SlaLinear title='A' value={1} shape='rounded' />);
    expect(screen.getByRole('progressbar')).toHaveClass('rounded-full');
  });

  it('drops the icon circle when icon is null', () => {
    const { container } = render(<SlaLinear title='A' value={1} icon={null} />);

    expect(container.querySelector('svg')).toBeNull();
  });
});

describe('SlaBadge', () => {
  it('writes the status out', () => {
    render(<SlaBadge label='SLA' statusLabel='Overdue' status='error' />);

    expect(screen.getByText('SLA')).toBeInTheDocument();
    expect(screen.getByText('Overdue')).toHaveClass('text-error-text');
  });

  it('gives each shape its radius', () => {
    render(
      <>
        <SlaBadge data-testid='rect' label='A' statusLabel='B' />
        <SlaBadge data-testid='pill' shape='pill' label='A' statusLabel='B' />
      </>,
    );

    expect(screen.getByTestId('rect')).toHaveClass('rounded-xs');
    expect(screen.getByTestId('pill')).toHaveClass('rounded-full');
  });
});

it('has no accessibility violations in any status', async () => {
  const { container } = render(
    <div>
      {STATUSES.map(status => (
        <div key={status}>
          <SlaCircle status={status} value={50} metric={5} label={`Circle ${status}`} />
          <SlaLinear status={status} value={50} title={`Linear ${status}`} />
          <SlaBadge status={status} label='SLA' statusLabel={status} />
        </div>
      ))}
    </div>,
  );

  expect(await axe(container)).toHaveNoViolations();
});
