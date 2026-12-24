import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { IndiaMap } from '@/components/ui/india-map';
import { INDIA_STATES } from '@/lib/india-map-data';

const DATA = { KA: 100, KL: 1200, UP: 150000 };

describe('IndiaMap', () => {
  it('covers 28 states and 8 union territories once each', () => {
    expect(INDIA_STATES).toHaveLength(36);
    expect(new Set(INDIA_STATES.map(({ code }) => code)).size).toBe(36);
    for (const { path } of INDIA_STATES) expect(path).toMatch(/^M[\d.]+ [\d.]+l/);
  });

  it('is one image with every value in a table when it cannot be used', () => {
    render(<IndiaMap label='Applications' data={DATA} />);

    expect(screen.getByRole('img', { name: 'Applications' })).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    const table = screen.getByRole('table', { name: 'Applications' });
    expect(within(table).getByRole('row', { name: 'Uttar Pradesh 1,50,000' })).toBeInTheDocument();
    expect(within(table).getByRole('row', { name: 'Goa No data' })).toBeInTheDocument();
  });

  it('colours by threshold and explains the steps', () => {
    const { container } = render(
      <IndiaMap label='Rate' data={{ KA: 10, KL: 11, GA: 99 }} thresholds={[10, 20, 30, 40]} />,
    );

    expect(container.querySelector('[data-code=KA]')).toHaveClass('fill-primary-100');
    expect(container.querySelector('[data-code=KL]')).toHaveClass('fill-primary-200');
    expect(container.querySelector('[data-code=GA]')).toHaveClass('fill-primary-700');
    expect(container.querySelector('[data-code=MH]')).toHaveClass('fill-neutral-200');
    expect(
      within(screen.getByRole('list', { name: 'Legend' }))
        .getAllByRole('listitem')
        .map(item => item.textContent),
    ).toEqual(['Up to 10', '10 to 20', '20 to 30', '30 to 40', 'Over 40', 'No data']);
  });

  it('copes with one value and with none', () => {
    const { container, rerender } = render(<IndiaMap label='A' data={{ KA: 5, KL: 5 }} />);
    expect(container.querySelector('[data-code=KA]')).toHaveClass('fill-primary-300');

    rerender(<IndiaMap label='A' data={{}} />);
    expect(container.querySelector('[data-code=KA]')).toHaveClass('fill-neutral-200');
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('selects with a click', async () => {
    const onSelect = vi.fn();
    render(<IndiaMap label='A' data={DATA} selected='KL' onSelect={onSelect} />);

    expect(screen.getByLabelText('Kerala: 1,200')).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByLabelText('Karnataka: 100'));
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('KA');
  });

  it('is one tab stop, with arrow keys between regions', async () => {
    const onSelect = vi.fn();
    render(<IndiaMap label='A' data={DATA} onSelect={onSelect} hideCredit />);

    await userEvent.tab();
    expect(screen.getByLabelText('Andaman and Nicobar Islands: No data')).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByLabelText('West Bengal: No data')).toHaveFocus();
    await userEvent.keyboard('{Home}{ArrowRight}{Enter}');
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('AP');
    await userEvent.tab();
    expect(document.body).toHaveFocus();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<IndiaMap label='A' data={DATA} onSelect={vi.fn()} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
