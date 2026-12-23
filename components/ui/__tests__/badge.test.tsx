import { render, screen } from '@testing-library/react';
import { Check } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { Badge } from '@/components/ui/badge';

const COLORS = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'danger',
  'info',
  'neutral',
] as const;

describe('Badge', () => {
  it('is an image named by its label', () => {
    render(<Badge label='New activity' />);

    expect(screen.getByRole('img', { name: 'New activity' })).toBeInTheDocument();
  });

  it('renders a dot with no content, even if children are passed', () => {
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

    expect(screen.getByRole('img', { name: '5 unread notifications' })).toHaveTextContent('5');
  });

  it('renders an icon badge with its icon', () => {
    render(
      <Badge type='icon' label='Verified'>
        <Check data-testid='icon' aria-hidden />
      </Badge>,
    );

    expect(screen.getByRole('img', { name: 'Verified' })).toContainElement(
      screen.getByTestId('icon'),
    );
  });

  it('is hidden from assistive technology when it has no label', () => {
    const { container } = render(
      <Badge type='digit' data-testid='decorative'>
        3
      </Badge>,
    );

    const badge = screen.getByTestId('decorative');

    expect(badge).toHaveAttribute('aria-hidden', 'true');
    expect(badge).not.toHaveAttribute('role');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(badge).toHaveTextContent('3');
    expect(container.querySelector('[aria-label]')).toBeNull();
  });

  it('falls back to a primary dot when type and color are null', () => {
    render(
      <>
        <Badge type={null} color={null} label='from null'>
          7
        </Badge>
        <Badge label='default' />
      </>,
    );

    const fromNull = screen.getByRole('img', { name: 'from null' });

    expect(fromNull).toBeEmptyDOMElement();
    expect(fromNull.className).toBe(screen.getByRole('img', { name: 'default' }).className);
  });

  it('accepts error as the same colour as danger', () => {
    render(
      <>
        <Badge color='danger' label='danger' />
        <Badge color='error' label='error' />
      </>,
    );

    expect(screen.getByRole('img', { name: 'error' }).className).toBe(
      screen.getByRole('img', { name: 'danger' }).className,
    );
  });

  it('gives every colour its own styling', () => {
    render(
      <div>
        {COLORS.map(color => (
          <Badge key={color} color={color} label={color} />
        ))}
      </div>,
    );

    const classNames = COLORS.map(color => screen.getByRole('img', { name: color }).className);

    expect(new Set(classNames).size).toBe(COLORS.length);
  });

  it('styles the base size and s apart, and m and l the same (as UX4G 3.4)', () => {
    render(
      <>
        <Badge label='base' />
        <Badge size='s' label='small' />
        <Badge size='m' label='medium' />
        <Badge size='l' label='large' />
      </>,
    );

    const cls = (name: string) => screen.getByRole('img', { name }).className;
    // m and l share values but keep their own class names, so compare the
    // custom properties they set rather than the class strings.
    const vars = (name: string) =>
      cls(name)
        .match(/\[--badge-[a-z]+:[^\]]+\]/g)
        ?.join(' ');

    expect(vars('base')).not.toBe(vars('small'));
    expect(vars('small')).not.toBe(vars('medium'));
    expect(vars('medium')).toBe(vars('large'));
  });

  it('keeps a line height of 1 on digit and icon badges', () => {
    // tailwind-merge drops a line-height that precedes a font-size utility, so
    // without this the digits inherit the surrounding line height.
    render(
      <>
        <Badge type='digit' label='digit'>
          3
        </Badge>
        <Badge type='icon' label='icon'>
          <Check aria-hidden />
        </Badge>
        <Badge type='dot' label='dot' />
      </>,
    );

    for (const name of ['digit', 'icon', 'dot']) {
      expect(screen.getByRole('img', { name })).toHaveClass('leading-none');
    }
  });

  it('lets a consumer className position it', () => {
    render(<Badge label='Positioned' className='absolute top-0' />);

    expect(screen.getByRole('img', { name: 'Positioned' })).toHaveClass('absolute', 'top-0');
  });

  it('has no accessibility violations, labelled or decorative', async () => {
    const { container } = render(
      <div>
        <Badge type='dot' color='success' label='Online' />
        <Badge type='digit' color='danger' label='3 unread messages'>
          3
        </Badge>
        <Badge type='icon' color='info' label='Verified'>
          <Check aria-hidden />
        </Badge>
        <div>
          3 new
          <Badge type='digit' color='error'>
            3
          </Badge>
        </div>
      </div>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
