import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { DraftBanner, DraftStatus } from '@/components/ui/draft-status';

describe('DraftStatus', () => {
  it.each([
    ['saving', undefined, 'Saving'],
    ['saved', '3:14 PM', 'Saved 3:14 PM'],
    ['saved', undefined, 'Saved'],
    ['success', '3:14 PM', 'Draft saved successfully at 3:14 PM'],
    ['success', undefined, 'Draft saved successfully'],
    ['error', undefined, 'Could not save draft'],
  ] as const)('shows %s (time: %s) as "%s"', (status, time, text) => {
    render(<DraftStatus status={status} time={time} />);

    expect(screen.getByRole('status')).toHaveTextContent(new RegExp(`^${text}$`));
  });

  it('keeps one live region across changes, so they are announced', () => {
    const { rerender } = render(<DraftStatus status='saving' />);
    const region = screen.getByRole('status');

    rerender(<DraftStatus status='saved' time='3:14 PM' />);

    expect(screen.getByRole('status')).toBe(region);
    expect(region).toHaveTextContent('Saved 3:14 PM');
  });

  it('replaces the default text with children', () => {
    render(<DraftStatus status='saved'>सहेजा गया</DraftStatus>);

    expect(screen.getByRole('status')).toHaveTextContent(/^सहेजा गया$/);
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<DraftStatus status='saving' />);

    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('DraftBanner', () => {
  it('shows the title as a heading with its description, tag and actions', () => {
    render(
      <DraftBanner
        title='Resume your application'
        description='Last saved today'
        tag='5 days left'
        actions={<button type='button'>Resume</button>}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Resume your application' })).toBeInTheDocument();
    expect(screen.getByText('Last saved today')).toBeInTheDocument();
    expect(screen.getByText('5 days left')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Resume' })).toBeInTheDocument();
  });

  it('changes its tint with the tone', () => {
    render(<DraftBanner data-testid='banner' title='Expired' tone='error' />);

    expect(screen.getByTestId('banner')).toHaveClass('bg-error-50');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<DraftBanner title='Resume' description='Saved' />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
