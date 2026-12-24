import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { MinistryTicker } from '@/components/blocks/ministry-hero';
import { MinistryHeroDefault } from '@/components/examples/blocks/ministry-hero-demo';

const UPDATES = [
  { id: 'a', text: 'First', href: '#a' },
  { id: 'b', text: 'Second', href: '#b' },
];

/** Sets the reduced motion preference. */
const setReducedMotion = (matches: boolean) =>
  vi.stubGlobal(
    'matchMedia',
    () => ({ matches, addEventListener: vi.fn(), removeEventListener: vi.fn() }) as never,
  );
/** Root-level function "wait" should have a JSDoc comment */
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe('MinistryTicker', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setReducedMotion(false);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('moves on its own and stops when paused', () => {
    render(<MinistryTicker updates={UPDATES} interval={1000} />);
    expect(screen.getByRole('link')).toHaveTextContent('First');
    wait(1000);
    expect(screen.getByRole('link')).toHaveTextContent('Second');
    fireEvent.click(screen.getByRole('button', { name: 'Pause updates' }));
    wait(5000);

    expect(screen.getByRole('link')).toHaveTextContent('Second');
    expect(screen.getByRole('button', { name: 'Play updates' })).toBeInTheDocument();
  });

  it('waits while the pointer or focus is on it', () => {
    render(<MinistryTicker updates={UPDATES} interval={1000} />);
    const region = screen.getByRole('region', { name: 'Latest updates' });
    fireEvent.pointerEnter(region);
    wait(5000);
    expect(screen.getByRole('link')).toHaveTextContent('First');
    fireEvent.pointerLeave(region);
    act(() => screen.getByRole('link').focus());
    wait(5000);

    expect(screen.getByRole('link')).toHaveTextContent('First');
  });

  it('never moves on its own under reduced motion', () => {
    setReducedMotion(true);
    render(<MinistryTicker updates={UPDATES} interval={1000} />);
    wait(5000);
    expect(screen.getByRole('link')).toHaveTextContent('First');
    expect(screen.queryByRole('button', { name: 'Pause updates' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Previous update' }));

    expect(screen.getByRole('link')).toHaveTextContent('Second');
    expect(screen.getByText('2 of 2')).toBeInTheDocument();
  });
});

describe('MinistryHero', () => {
  it('has one h1, and named sections', () => {
    render(<MinistryHeroDefault />);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('region', { name: 'Important information' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Key figures' })).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<MinistryHeroDefault />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
