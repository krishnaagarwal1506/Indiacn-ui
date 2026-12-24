import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  formatSlotTime,
  TimeSlotCompact,
  TimeSlotWeekly,
  type ITimeSlotDay,
} from '@/components/ui/time-slot';

const DAYS: ITimeSlotDay[] = [
  {
    date: new Date(2026, 3, 13),
    slots: [
      { time: '09:00', available: 4 },
      { time: '09:30', available: 0 },
      { time: '14:00', available: 1 },
    ],
  },
  { date: new Date(2026, 3, 14), closed: 'holiday', closedReason: 'Ambedkar Jayanti' },
  {
    date: new Date(2026, 3, 15),
    slots: [
      { time: '09:00', available: 5 },
      { time: '09:30', available: 3 },
    ],
  },
  { date: new Date(2026, 3, 18), closed: 'weekly-off' },
];
const TODAY = new Date(2026, 3, 13);

afterEach(() => vi.unstubAllGlobals());

/** The slot button with this name. */
const slot = (name: RegExp) => screen.getByRole('button', { name });

describe('formatSlotTime', () => {
  it('shows 24-hour times on a 12-hour clock', () => {
    expect(['00:00', '09:05', '12:00', '14:30'].map(formatSlotTime)).toEqual([
      '12:00 AM',
      '9:05 AM',
      '12:00 PM',
      '2:30 PM',
    ]);
  });
});

describe('TimeSlotWeekly', () => {
  it('names each slot with its day, time and places left', () => {
    render(<TimeSlotWeekly days={DAYS} today={TODAY} />);

    expect(slot(/^Mon 13 Apr, 9:00 AM, 4 slots$/)).toBeInTheDocument();
    expect(slot(/^Mon 13 Apr, 2:00 PM, 1 slot$/)).toBeInTheDocument();
  });

  it('offers no button for full slots or closed days', () => {
    render(<TimeSlotWeekly days={DAYS} today={TODAY} />);

    expect(screen.queryByRole('button', { name: /13 Apr, 9:30 AM/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /14 Apr/ })).not.toBeInTheDocument();
    expect(screen.getByText('Ambedkar Jayanti')).toBeInTheDocument();
  });

  it('chooses a slot, then allows confirming it', () => {
    const onValueChange = vi.fn();
    const onConfirm = vi.fn();
    render(
      <TimeSlotWeekly
        days={DAYS}
        today={TODAY}
        onValueChange={onValueChange}
        onConfirm={onConfirm}
      />,
    );
    const confirm = screen.getByRole('button', { name: 'Confirm' });
    expect(confirm).toBeDisabled();

    fireEvent.click(slot(/13 Apr, 9:00 AM/));
    const chosen = { date: DAYS[0].date, time: '09:00' };
    expect(onValueChange).toHaveBeenCalledWith(chosen);
    expect(slot(/13 Apr, 9:00 AM/)).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(confirm);
    expect(onConfirm).toHaveBeenCalledWith(chosen);
  });

  it('leaves a controlled value alone', () => {
    render(<TimeSlotWeekly days={DAYS} today={TODAY} value={null} />);
    fireEvent.click(slot(/13 Apr, 9:00 AM/));

    expect(slot(/13 Apr, 9:00 AM/)).toHaveAttribute('aria-pressed', 'false');
  });

  it('has one tab stop, and arrows skip closed days and full slots', async () => {
    render(<TimeSlotWeekly days={DAYS} today={TODAY} />);
    const stops = () =>
      [...document.querySelectorAll('button[data-day]')].filter(
        button => button.getAttribute('tabindex') === '0',
      );
    expect(stops()).toEqual([slot(/13 Apr, 9:00 AM/)]);

    slot(/13 Apr, 9:00 AM/).focus();
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' });
    await waitFor(() => expect(slot(/15 Apr, 9:00 AM/)).toHaveFocus());
    fireEvent.keyDown(document.activeElement!, { key: 'Home' });
    await waitFor(() => expect(slot(/13 Apr, 9:00 AM/)).toHaveFocus());
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' });
    await waitFor(() => expect(slot(/13 Apr, 2:00 PM/)).toHaveFocus());
    expect(stops()).toHaveLength(1);
  });

  it('moves between days with the small-screen arrows', () => {
    render(<TimeSlotWeekly days={DAYS} today={TODAY} />);
    expect(screen.getByRole('button', { name: 'Previous day' })).toBeDisabled();
    expect(screen.getByText('Today')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Next day' }));
    expect(screen.queryByText('Today')).not.toBeInTheDocument();
    expect(screen.getByText('Tue 14 Apr')).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<TimeSlotWeekly days={DAYS} today={TODAY} onConfirm={vi.fn()} />);

    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('TimeSlotCompact', () => {
  const day = (name: RegExp) => screen.getByRole('button', { name });

  it('shows the times of the picked day and chooses one', () => {
    const onValueChange = vi.fn();
    render(<TimeSlotCompact days={DAYS} today={TODAY} onValueChange={onValueChange} />);
    expect(screen.getByText('Pick a date to see its times')).toBeInTheDocument();

    fireEvent.click(day(/13 April 2026$/));
    expect(screen.getByRole('button', { name: '9:30 AM, No slots available' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: '9:00 AM, 4 slots' }));

    expect(onValueChange).toHaveBeenLastCalledWith({ date: DAYS[0].date, time: '09:00' });
  });

  it('says why a day is unavailable and does not pick it', () => {
    render(<TimeSlotCompact days={DAYS} today={TODAY} />);
    const holiday = day(/14 April 2026, Public holiday, Ambedkar Jayanti/);

    expect(holiday).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(holiday);
    expect(screen.getByText('Pick a date to see its times')).toBeInTheDocument();
    expect(day(/16 April 2026, No slots available/)).toHaveAttribute('aria-disabled', 'true');
  });

  it('clears the time when another day is picked', () => {
    const onValueChange = vi.fn();
    render(
      <TimeSlotCompact
        days={DAYS}
        today={TODAY}
        defaultValue={{ date: DAYS[0].date, time: '09:00' }}
        onValueChange={onValueChange}
      />,
    );
    fireEvent.click(day(/15 April 2026$/));

    expect(onValueChange).toHaveBeenCalledWith(null);
  });

  it('moves by day, week and month from the keyboard', () => {
    const onMonthChange = vi.fn();
    render(<TimeSlotCompact days={DAYS} today={TODAY} onMonthChange={onMonthChange} />);
    day(/13 April 2026/).focus();

    fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' });
    expect(day(/14 April 2026/)).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' });
    expect(day(/21 April 2026/)).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: 'Home' });
    expect(day(/20 April 2026/)).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: 'PageDown' });
    expect(day(/20 May 2026/)).toHaveFocus();
    expect(onMonthChange).toHaveBeenCalledWith(new Date(2026, 4, 1));
  });

  it('moves focus to the times and back when only one pane shows', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    render(<TimeSlotCompact days={DAYS} today={TODAY} />);
    fireEvent.click(day(/13 April 2026$/));
    expect(document.activeElement).toHaveTextContent('13 April 2026');

    fireEvent.click(screen.getByRole('button', { name: 'Back to calendar' }));
    expect(day(/13 April 2026$/)).toHaveFocus();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <TimeSlotCompact
        days={DAYS}
        today={TODAY}
        defaultValue={{ date: DAYS[0].date, time: '09:00' }}
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
