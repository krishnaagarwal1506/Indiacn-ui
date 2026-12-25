import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { SessionTimeout } from '@/components/blocks/session-timeout/session-timeout';
import {
  SessionTimeoutEnded,
  SessionTimeoutExpiring,
  SessionTimeoutSoon,
} from '@/components/examples/blocks/session-timeout-demo';

const NOW = new Date('2026-04-12T10:00:00Z').getTime();

/** Moves the clock and lets the timers run. */
const advance = (seconds: number) => act(() => vi.advanceTimersByTime(seconds * 1000));

/** The block with a deadline some seconds away. */
const timeout = (seconds: number, props: Partial<Parameters<typeof SessionTimeout>[0]> = {}) => (
  <SessionTimeout
    deadline={NOW + seconds * 1000}
    onStay={vi.fn()}
    onSignOut={vi.fn()}
    signInHref='/sign-in'
    {...props}
  />
);

describe('SessionTimeout', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('opens by itself, turns urgent and ends', () => {
    const onExpire = vi.fn();
    render(timeout(310, { onExpire }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    advance(10);
    expect(screen.getByRole('dialog', { name: 'Your session is expiring' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Stay signed in' })).toHaveFocus();
    advance(240);
    expect(
      screen.getByRole('dialog', { name: 'Your session is expiring soon' }),
    ).toBeInTheDocument();
    expect(onExpire).not.toHaveBeenCalled();
    advance(60);
    expect(screen.getByRole('dialog', { name: 'Session ended' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sign in to continue' })).toHaveAttribute(
      'href',
      '/sign-in',
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it('closes when the server extends the session', () => {
    const { rerender } = render(timeout(100));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    rerender(timeout(900));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('stays open on Escape and reports a failed extension', async () => {
    render(timeout(100, { onStay: vi.fn().mockRejectedValue(new Error('offline')) }));
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Stay signed in' }));
    });
    expect(screen.getByRole('alert')).toHaveTextContent('We could not extend your session.');
  });

  it.each([
    ['expiring', SessionTimeoutExpiring],
    ['soon', SessionTimeoutSoon],
    ['ended', SessionTimeoutEnded],
  ])('has no accessibility violations: %s', async (_name, Screen) => {
    vi.useRealTimers();
    render(<Screen />);
    expect(await axe(screen.getByRole('dialog'))).toHaveNoViolations();
  });
});
