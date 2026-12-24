import { act, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { formatTimeLeft, SessionCountdown, SessionTimer } from '@/components/ui/session-timer';

const NOW = new Date('2026-04-12T10:00:00Z').getTime();

/** Moves the clock and lets the timers run. */
const advance = (seconds: number) => act(() => vi.advanceTimersByTime(seconds * 1000));

/** The drawn time. */
const time = () => screen.getByRole('timer', { name: 'Time left' });

describe('SessionTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('formats minutes and hours', () => {
    expect(formatTimeLeft(287)).toBe('04:47');
    expect(formatTimeLeft(85500)).toBe('23:45:00');
  });

  it('counts down each second from the deadline', () => {
    render(<SessionTimer deadline={NOW + 287_000} />);
    expect(time()).toHaveTextContent('04:47');
    advance(1);
    expect(time()).toHaveTextContent('04:46');
  });

  it('is right again after the tab was in the background', () => {
    render(<SessionTimer deadline={NOW + 287_000} />);
    vi.setSystemTime(NOW + 200_000);
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(time()).toHaveTextContent('01:27');
  });

  it('changes to the warning state', () => {
    render(<SessionTimer deadline={NOW + 62_000} warningAt={60} />);
    const root = document.querySelector('[data-slot=session-timer]');
    expect(root).toHaveAttribute('data-state', 'normal');
    advance(2);
    expect(root).toHaveAttribute('data-state', 'warning');
  });

  it('announces only at the thresholds', () => {
    render(<SessionTimer deadline={NOW + 62_000} announceAt={[60, 30]} />);
    const status = screen.getByRole('status');
    advance(1);
    expect(status).toBeEmptyDOMElement();
    advance(1);
    expect(status).toHaveTextContent('1 minute left');
    advance(10);
    expect(status).toHaveTextContent('1 minute left');
    advance(20);
    expect(status).toHaveTextContent('30 seconds left');
  });

  it('calls onExpire once per deadline', () => {
    const onExpire = vi.fn();
    const { rerender } = render(<SessionTimer deadline={NOW + 2_000} onExpire={onExpire} />);
    advance(1);
    expect(onExpire).not.toHaveBeenCalled();
    advance(30);
    expect(onExpire).toHaveBeenCalledTimes(1);
    expect(time()).toHaveTextContent('00:00');

    rerender(<SessionTimer deadline={NOW + 60_000} onExpire={onExpire} />);
    expect(onExpire).toHaveBeenCalledTimes(1);
    advance(60);
    expect(onExpire).toHaveBeenCalledTimes(2);
  });

  it('does not guess the time on the server', () => {
    expect(renderToString(<SessionCountdown deadline={NOW + 5_000} />)).toContain('--:--');
  });

  it('has no accessibility violations', async () => {
    vi.useRealTimers();
    const { container } = render(<SessionTimer deadline={Date.now() + 287_000} duration={600} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
