import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { Spinner } from '@/components/ui/spinner';

const VARIANTS = {
  full: 'var(--spin-2)_360deg)_border-box]',
  partial: 'transparent_90deg,transparent_360deg)_border-box]',
  split: 'transparent_270deg,transparent_360deg)_border-box]',
} as const;

const COLORS = {
  primary: ['[--spin-1:var(--color-primary-600)]', '[--spin-2:var(--color-primary-100)]'],
  danger: ['[--spin-1:var(--color-error-600)]', '[--spin-2:var(--color-error-100)]'],
  inverse: [
    '[--spin-1:color-mix(in_srgb,var(--color-white)_25%,transparent)]',
    '[--spin-2:var(--color-white)]',
  ],
} as const;

const SIZES = {
  xs: ['size-4', 'border-[3px]'],
  s: ['size-5', 'border-[3px]'],
  m: ['size-6', 'border-4'],
  l: ['size-8', 'border-4'],
  xl: ['size-10', 'border-4'],
} as const;

describe('Spinner', () => {
  it('is a status region with a screen-reader label', () => {
    render(<Spinner />);

    const spinner = screen.getByRole('status');
    const label = screen.getByText('Loading...');

    expect(spinner).toContainElement(label);
    expect(label).toHaveClass('sr-only');
  });

  it('uses a custom label', () => {
    render(<Spinner label='Saving form' />);

    expect(screen.getByRole('status')).toHaveTextContent('Saving form');
  });

  it('is a full, primary, m ring that only rotates when motion is allowed by default', () => {
    render(<Spinner />);

    const spinner = screen.getByRole('status');

    expect(spinner).toHaveClass(
      'rounded-full',
      'border-transparent',
      'motion-safe:animate-[spin_0.9s_linear_infinite]',
      ...COLORS.primary,
      ...SIZES.m,
    );
    expect(spinner.className).toContain(VARIANTS.full);
    expect(spinner.className).not.toMatch(/(^|\s)animate-/);
  });

  it.each(Object.entries(VARIANTS))('renders the %s ring', (variant, fragment) => {
    render(<Spinner variant={variant as keyof typeof VARIANTS} />);

    const { className } = screen.getByRole('status');

    expect(className).toContain(fragment);
    for (const other of Object.values(VARIANTS).filter(f => f !== fragment)) {
      expect(className).not.toContain(other);
    }
  });

  it.each(Object.entries(COLORS))('renders the %s colour', (color, classes) => {
    render(<Spinner color={color as keyof typeof COLORS} />);

    expect(screen.getByRole('status')).toHaveClass(...classes);
  });

  it('keeps inverse white in dark mode: --color-white is #fff in both themes, unlike --neutral-0', () => {
    render(<Spinner color='inverse' />);

    const { className } = screen.getByRole('status');
    expect(className).toContain('var(--color-white)');
    expect(className).not.toMatch(/dark:|neutral-0/);

    // Tailwind defines --color-white once; the theme must not redefine it per mode. The theme's
    // own white (--neutral-0) does flip, which is why the ring cannot use it.
    const tailwind = readFileSync(resolve('node_modules/tailwindcss/theme.css'), 'utf8');
    const theme = readFileSync(resolve('app/globals.css'), 'utf8');
    expect(tailwind).toMatch(/--color-white:\s*#fff;/);
    expect(theme).not.toMatch(/--color-white\s*:/);
    const block = (selector: string) =>
      theme.slice(
        theme.indexOf(`${selector} {`),
        theme.indexOf('\n}', theme.indexOf(`${selector} {`)),
      );
    expect(block(':root')).toMatch(/--neutral-0:\s*#ffffff;/);
    expect(block('.dark')).toMatch(/--neutral-0:\s*#0a0a0a;/);
  });

  it('has no neutral colour (3.4 defines none)', () => {
    // @ts-expect-error -- `neutral` is not a Spinner colour
    render(<Spinner color='neutral' />);

    expect(screen.getByRole('status').className).not.toContain('[--spin-1:');
  });

  it('is decorative when asked: aria-hidden, no status role, no label', () => {
    const { container } = render(<Spinner decorative label='Ignored' data-testid='spinner' />);

    const spinner = screen.getByTestId('spinner');
    expect(spinner).toHaveAttribute('aria-hidden', 'true');
    expect(spinner).not.toHaveAttribute('role');
    expect(spinner).toBeEmptyDOMElement();
    expect(screen.queryByRole('status')).toBeNull();
    expect(container).not.toHaveTextContent('Ignored');
  });

  it('is a span, so it can sit inside a button or a line of text', () => {
    render(<Spinner />);

    expect(screen.getByRole('status').tagName).toBe('SPAN');
  });

  it('announces when mounted into a live region already on the page', () => {
    const { rerender } = render(<div aria-live='polite' data-testid='region' />);
    rerender(
      <div aria-live='polite' data-testid='region'>
        <Spinner label='Saving form' />
      </div>,
    );

    expect(screen.getByTestId('region')).toHaveTextContent('Saving form');
  });

  it.each(Object.entries(SIZES))('renders the %s size', (size, classes) => {
    render(<Spinner size={size as keyof typeof SIZES} />);

    expect(screen.getByRole('status')).toHaveClass(...classes);
  });

  it('merges a custom className and passes through props', () => {
    render(<Spinner className='ml-2' data-testid='spinner' aria-live='polite' />);

    const spinner = screen.getByTestId('spinner');

    expect(spinner).toHaveClass('ml-2', 'size-6');
    expect(spinner).toHaveAttribute('aria-live', 'polite');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <div>
        <Spinner />
        <Spinner variant='partial' color='danger' size='xs' label='Deleting' />
        <Spinner variant='split' color='inverse' size='xl' label='Uploading' />
        <button type='button' aria-busy='true'>
          <Spinner decorative size='xs' />
          Saving
        </button>
      </div>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
