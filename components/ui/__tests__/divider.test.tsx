import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { Divider } from '@/components/ui/divider';
import { Body2, Label2 } from '@/components/ui/typography';

describe('Divider', () => {
  it('renders a decorative horizontal 1px line by default', () => {
    render(<Divider data-testid='divider' />);

    const divider = screen.getByTestId('divider');
    expect(divider).toHaveAttribute('data-orientation', 'horizontal');
    expect(divider).toHaveAttribute('role', 'none');
    expect(divider).toHaveClass('h-px', 'w-full', 'bg-neutral-200');
    expect(screen.queryByRole('separator')).not.toBeInTheDocument();
  });

  it('renders a vertical line that stretches to its row', () => {
    render(<Divider data-testid='divider' orientation='vertical' />);

    const divider = screen.getByTestId('divider');
    expect(divider).toHaveAttribute('data-orientation', 'vertical');
    expect(divider).toHaveClass('w-px', 'self-stretch', 'bg-neutral-200');
    expect(divider).not.toHaveClass('h-px');
  });

  it('exposes a separator role with orientation when not decorative', () => {
    render(<Divider decorative={false} orientation='vertical' />);

    const divider = screen.getByRole('separator');
    expect(divider).toHaveAttribute('aria-orientation', 'vertical');
  });

  it('exposes a horizontal separator without aria-orientation (the implicit default)', () => {
    render(<Divider decorative={false} />);

    expect(screen.getByRole('separator')).not.toHaveAttribute('aria-orientation');
  });

  it('merges a custom className and forwards props', () => {
    render(<Divider data-testid='divider' className='my-4' id='section-break' />);

    const divider = screen.getByTestId('divider');
    expect(divider).toHaveClass('my-4', 'h-px');
    expect(divider).toHaveAttribute('id', 'section-break');
  });

  it('renders its child element with asChild', () => {
    render(
      <Divider asChild decorative={false}>
        <hr data-testid='rule' />
      </Divider>,
    );

    const rule = screen.getByTestId('rule');
    expect(rule.tagName).toBe('HR');
    expect(rule).toHaveAttribute('role', 'separator');
    expect(rule).toHaveClass('h-px', 'bg-neutral-200');
  });

  it('keeps an explicit height on a vertical divider outside a flex row', () => {
    render(<Divider data-testid='divider' orientation='vertical' className='h-6' />);

    expect(screen.getByTestId('divider')).toHaveClass('h-6', 'w-px');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <div>
        <Body2>Item 1</Body2>
        <Divider />
        <Body2>Item 2</Body2>
        <div className='flex'>
          <Label2>Docs</Label2>
          <Divider orientation='vertical' />
          <Label2>Source</Label2>
          <Divider decorative={false} orientation='vertical' />
          <Label2>License</Label2>
        </div>
      </div>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
