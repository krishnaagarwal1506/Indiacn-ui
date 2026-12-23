import { render, screen } from '@testing-library/react';
import { Box } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { Tag } from '@/components/ui/tag';

const VARIANTS = ['tonal', 'filled', 'outline', 'text'] as const;
const COLORS = ['primary', 'success', 'warning', 'error', 'info', 'neutral'] as const;
const SIZES = ['m', 's'] as const;
const SHAPES = ['rect', 'pill'] as const;

describe('Tag', () => {
  it('renders its text in a span, readable as plain text', () => {
    render(<Tag>Draft</Tag>);

    const tag = screen.getByText('Draft');

    expect(tag.tagName).toBe('SPAN');
    expect(tag).not.toHaveAttribute('role');
  });

  it('renders the same as an explicit tonal, primary, m, rect tag by default', () => {
    render(
      <>
        <Tag>default</Tag>
        <Tag variant='tonal' color='primary' size='m' shape='rect'>
          explicit
        </Tag>
      </>,
    );

    expect(screen.getByText('default').className).toBe(screen.getByText('explicit').className);
  });

  it('falls back to the defaults when variant, colour, size and shape are null', () => {
    render(
      <>
        <Tag variant={null} color={null} size={null} shape={null}>
          from null
        </Tag>
        <Tag>default</Tag>
      </>,
    );

    expect(screen.getByText('from null').className).toBe(screen.getByText('default').className);
  });

  it('gives every variant and colour its own styling', () => {
    render(
      <div>
        {VARIANTS.flatMap(variant =>
          COLORS.map(color => (
            <Tag key={`${variant}-${color}`} variant={variant} color={color}>
              {`${variant}-${color}`}
            </Tag>
          )),
        )}
      </div>,
    );

    const classNames = VARIANTS.flatMap(variant =>
      COLORS.map(color => screen.getByText(`${variant}-${color}`).className),
    );

    expect(new Set(classNames).size).toBe(VARIANTS.length * COLORS.length);
  });

  it('gives the text variant no fill and no visible border', () => {
    render(
      <div>
        {COLORS.map(color => (
          <Tag key={color} variant='text' color={color}>
            {color}
          </Tag>
        ))}
      </div>,
    );

    for (const color of COLORS) {
      const { className } = screen.getByText(color);

      expect(className).not.toMatch(/(^|\s)bg-/);
      expect(className).not.toMatch(/(^|\s)border-(?!transparent)[a-z]+-/);
    }
  });

  it('changes only the vertical padding between sizes m and s', () => {
    render(
      <>
        <Tag size='m'>medium</Tag>
        <Tag size='s'>small</Tag>
      </>,
    );

    const strip = (el: HTMLElement) =>
      el.className
        .split(' ')
        .filter(c => !c.startsWith('py-'))
        .join(' ');

    expect(screen.getByText('medium').className).not.toBe(screen.getByText('small').className);
    expect(strip(screen.getByText('medium'))).toBe(strip(screen.getByText('small')));
  });

  it('changes only the radius between rect and pill shapes', () => {
    render(
      <>
        <Tag variant='outline'>rect</Tag>
        <Tag variant='outline' shape='pill'>
          pill
        </Tag>
      </>,
    );

    const strip = (el: HTMLElement) =>
      el.className
        .split(' ')
        .filter(c => !c.startsWith('rounded-'))
        .join(' ');

    expect(screen.getByText('rect').className).not.toBe(screen.getByText('pill').className);
    expect(strip(screen.getByText('rect'))).toBe(strip(screen.getByText('pill')));
  });

  it('renders a leading icon beside the text', () => {
    render(
      <Tag>
        <Box data-testid='icon' aria-hidden='true' />
        Boxed
      </Tag>,
    );

    expect(screen.getByText('Boxed')).toContainElement(screen.getByTestId('icon'));
  });

  it('lets a consumer className win over the built-in padding and radius', () => {
    render(
      <Tag className='custom-class rounded-none py-3' data-testid='tag'>
        Custom
      </Tag>,
    );

    const tag = screen.getByTestId('tag');

    expect(tag).toHaveClass('custom-class', 'py-3', 'rounded-none');
    expect(tag.className).not.toMatch(/\bpy-1\b|rounded-\[0\.25rem\]/);
  });

  it('has no accessibility violations in any variant, colour, size or shape', async () => {
    const { container } = render(
      <div>
        {VARIANTS.flatMap(variant =>
          COLORS.flatMap(color =>
            SIZES.flatMap(size =>
              SHAPES.map(shape => (
                <Tag
                  key={`${variant}-${color}-${size}-${shape}`}
                  variant={variant}
                  color={color}
                  size={size}
                  shape={shape}
                >
                  {`${variant} ${color}`}
                </Tag>
              )),
            ),
          ),
        )}
      </div>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
