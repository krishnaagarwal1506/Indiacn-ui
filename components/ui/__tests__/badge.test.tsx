import { render, screen } from '@testing-library/react';
import { Check } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { Badge } from '@/components/ui/badge';

const COLORS = {
  primary: 'bg-primary',
  secondary: 'bg-secondary',
  tertiary: 'bg-tertiary',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-error',
  info: 'bg-info',
  neutral: 'bg-neutral-200',
} as const;

describe('Badge', () => {
  it('is a base-size primary dot by default', () => {
    render(<Badge label='New activity' />);

    const badge = screen.getByRole('img', { name: 'New activity' });

    expect(badge).toHaveClass('bg-primary', 'rounded-full', '[--badge-dot:0.5rem]');
    expect(badge).toBeEmptyDOMElement();
  });

  it('renders a dot with no content even if children are passed', () => {
    render(
      <Badge type='dot' label='Unread'>
        9
      </Badge>,
    );

    expect(screen.getByRole('img', { name: 'Unread' })).toBeEmptyDOMElement();
  });

  it('renders a digit badge with its digits and an accessible name', () => {
    render(
      <Badge type='digit' label='5 unread notifications'>
        5
      </Badge>,
    );

    const badge = screen.getByRole('img', { name: '5 unread notifications' });

    expect(badge).toHaveTextContent('5');
    expect(badge).toHaveClass('px-1', 'h-(--badge-sz)');
  });

  it('renders an icon badge with its icon and an accessible name', () => {
    render(
      <Badge type='icon' label='Verified'>
        <Check data-testid='icon' aria-hidden />
      </Badge>,
    );

    const badge = screen.getByRole('img', { name: 'Verified' });

    expect(badge).toContainElement(screen.getByTestId('icon'));
    expect(badge).toHaveClass('p-0');
  });

  for (const [color, bg] of Object.entries(COLORS)) {
    it(`renders the ${color} colour`, () => {
      render(<Badge color={color as keyof typeof COLORS} label={`${color} badge`} />);

      expect(screen.getByRole('img', { name: `${color} badge` })).toHaveClass(bg);
    });
  }

  it('uses the UX4G base size when no size is given: 8px dot, 18px digit box', () => {
    render(
      <>
        <Badge type='dot' label='base dot' />
        <Badge type='digit' label='base digit'>
          4
        </Badge>
      </>,
    );

    const dot = screen.getByRole('img', { name: 'base dot' });
    const digit = screen.getByRole('img', { name: 'base digit' });

    expect(dot).toHaveClass('[--badge-dot:0.5rem]', 'size-(--badge-dot)');
    expect(digit).toHaveClass('[--badge-sz:1.125rem]', '[--badge-fs:0.5625rem]', 'h-(--badge-sz)');
  });

  it('uses UX4G sizes: s is 10px, m and l are 12px', () => {
    render(
      <>
        <Badge size='s' label='small' />
        <Badge size='m' label='medium' />
        <Badge size='l' label='large' />
      </>,
    );

    expect(screen.getByRole('img', { name: 'small' })).toHaveClass(
      '[--badge-dot:0.625rem]',
      '[--badge-sz:0.625rem]',
    );
    expect(screen.getByRole('img', { name: 'medium' })).toHaveClass('[--badge-sz:0.75rem]');
    expect(screen.getByRole('img', { name: 'large' })).toHaveClass('[--badge-sz:0.75rem]');
  });

  it('merges a custom className', () => {
    render(<Badge label='Positioned' className='absolute top-0' />);

    expect(screen.getByRole('img', { name: 'Positioned' })).toHaveClass('absolute', 'top-0');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <div>
        <Badge type='dot' color='success' label='Online' />
        <Badge type='digit' color='danger' label='3 unread messages'>
          3
        </Badge>
        <Badge type='icon' color='info' label='Verified'>
          <Check aria-hidden />
        </Badge>
      </div>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
