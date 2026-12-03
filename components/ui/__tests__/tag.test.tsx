import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { Tag } from '@/components/ui/tag';

const VARIANTS = ['tonal', 'filled', 'outline', 'text'] as const;
const COLORS = ['primary', 'success', 'warning', 'error', 'info', 'neutral'] as const;

const EXPECTED = {
  tonal: {
    primary: ['bg-primary-100', 'text-primary'],
    success: ['bg-success-100', 'text-success-800'],
    warning: ['bg-warning-100', 'text-warning-800'],
    error: ['bg-error-100', 'text-error-800'],
    info: ['bg-info-100', 'text-info-800'],
    neutral: ['bg-neutral-200', 'text-neutral'],
  },
  filled: {
    primary: ['bg-primary', 'text-primary-foreground'],
    success: ['bg-success', 'text-success-foreground'],
    warning: ['bg-warning', 'text-warning-foreground'],
    error: ['bg-error', 'text-error-foreground'],
    info: ['bg-info', 'text-info-foreground'],
    neutral: ['bg-inverse', 'text-inverse-foreground'],
  },
  outline: {
    primary: ['border-primary-300', 'text-primary'],
    success: ['border-success', 'text-success-800'],
    warning: ['border-secondary-300', 'text-secondary-800'],
    error: ['border-error-300', 'text-error-800'],
    info: ['border-info-300', 'text-info-800'],
    neutral: ['border-neutral-300', 'text-neutral'],
  },
  text: {
    primary: ['text-primary'],
    success: ['text-success-800'],
    warning: ['text-secondary-800'],
    error: ['text-error-800'],
    info: ['text-info-800'],
    neutral: ['text-neutral'],
  },
} as const;

describe('Tag', () => {
  it('renders its text as a tonal primary tag by default', () => {
    render(<Tag>Draft</Tag>);

    const tag = screen.getByText('Draft');

    expect(tag).toBeInTheDocument();
    expect(tag).toHaveClass('bg-primary-100', 'text-primary');
  });

  it('uses the single UX4G tag-s size: 2px 8px padding, 4px radius, 1px border', () => {
    render(<Tag>Sized</Tag>);

    expect(screen.getByText('Sized')).toHaveClass('px-2', 'py-0.5', 'rounded-[0.25rem]', 'border');
  });

  for (const variant of VARIANTS) {
    for (const color of COLORS) {
      it(`renders the ${variant} ${color} tag`, () => {
        render(
          <Tag variant={variant} color={color}>
            {`${variant}-${color}`}
          </Tag>,
        );

        expect(screen.getByText(`${variant}-${color}`)).toHaveClass(...EXPECTED[variant][color]);
      });
    }
  }

  it('gives only the outline variant a visible border colour', () => {
    render(
      <>
        <Tag variant='outline'>outline</Tag>
        <Tag variant='text'>text</Tag>
      </>,
    );

    expect(screen.getByText('outline')).toHaveClass('border-primary-300');
    expect(screen.getByText('text').className).not.toMatch(/border-primary/);
    expect(screen.getByText('text').className).not.toMatch(/\bbg-/);
  });

  it('merges a custom className and forwards props', () => {
    render(
      <Tag className='custom-class' data-testid='tag'>
        Custom
      </Tag>,
    );

    expect(screen.getByTestId('tag')).toHaveClass('custom-class');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <div>
        {VARIANTS.map(variant =>
          COLORS.map(color => (
            <Tag key={`${variant}-${color}`} variant={variant} color={color}>
              {`${variant} ${color}`}
            </Tag>
          )),
        )}
      </div>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
