import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { InspectionSlot } from '@/components/blocks/inspection-slot/inspection-slot';
import {
  InspectionSlotAutoScheduled,
  InspectionSlotConfirmation,
  InspectionSlotConfirmed,
  InspectionSlotNotification,
  InspectionSlotReschedule,
  InspectionSlotSelection,
} from '@/components/examples/blocks/inspection-slot-demo';

const DATE = new Date(2026, 3, 16);
const SLOT = { date: DATE, time: '11:00' };
const DAYS = [
  {
    date: DATE,
    slots: [
      { time: '11:00', available: 3 },
      { time: '12:00', available: 2 },
    ],
  },
];

/** Renders the flow without the portal header. */
const renderFlow = (props: Partial<Parameters<typeof InspectionSlot>[0]> = {}) =>
  render(
    <InspectionSlot
      header={null}
      serviceName='Income Certificate'
      applicationId='INC-1'
      inspection={{
        type: 'Address check',
        reason: 'We must check your address.',
        scheduleBy: '24 Apr 2026',
        location: 'Kothrud, Pune',
      }}
      inspector={{ role: 'Revenue Inspector', office: 'Pune' }}
      days={DAYS}
      today={new Date(2026, 3, 13)}
      onConfirm={vi.fn()}
      {...props}
    />,
  );

/** Clicks the button with this text. Looking up by role is slow beside a month of buttons. */
const click = (name: string) => fireEvent.click(screen.getByText(name, { selector: 'button *' }));

describe('InspectionSlot', () => {
  it('goes from the notice to the check without booking', () => {
    const onConfirm = vi.fn();
    renderFlow({ onConfirm, slotMinutes: 30 });

    click('Schedule inspection');
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    fireEvent.click(screen.getByLabelText(/16 April 2026/));
    fireEvent.click(screen.getByLabelText(/^11:00 AM/));
    expect(screen.getByText(/^Selected:/)).toHaveTextContent('11:00 AM to 11:30 AM');
    click('Continue');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Confirm your inspection');
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('books the slot and shows the reference', async () => {
    const onConfirm = vi.fn().mockResolvedValue({ reference: 'INSP-1' });
    renderFlow({ onConfirm, initialStep: 'confirm', initialSlot: SLOT });

    click('Confirm inspection');
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Inspection scheduled' })).toHaveFocus(),
    );
    expect(onConfirm).toHaveBeenCalledWith(SLOT);
    expect(screen.getByText(/INSP-1/)).toBeInTheDocument();
  });

  it('needs a slot before the check', () => {
    renderFlow({ initialStep: 'slot' });
    click('Continue');

    expect(screen.getByRole('alert')).toHaveTextContent('Choose a date and a time.');
    expect(screen.getByRole('button', { name: /16 April 2026/ })).toHaveFocus();
    expect(screen.getByRole('group', { name: 'Inspection slot' })).toHaveAccessibleDescription(
      'Choose a date and a time.',
    );
  });

  it('blocks a second click, then shows the error and keeps the slot', async () => {
    let finish: (result: { error: string }) => void = () => {};
    const onConfirm = vi.fn(() => new Promise<{ error: string }>(resolve => (finish = resolve)));
    renderFlow({ onConfirm, initialStep: 'confirm', initialSlot: SLOT });

    click('Confirm inspection');
    click('Confirm inspection');
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Choose a different slot' })).toBeDisabled();

    await act(async () => finish({ error: 'That slot was just taken.' }));
    expect(screen.getByRole('alert')).toHaveTextContent('That slot was just taken.');
    expect(screen.getByText('11:00 AM')).toBeInTheDocument();
  });

  it('accepts the slot the officer picked', async () => {
    const onConfirm = vi.fn();
    renderFlow({ onConfirm, officerSlot: SLOT });

    expect(screen.queryByRole('button', { name: /different time/ })).not.toBeInTheDocument();
    click('Accept slot');
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Inspection scheduled' })).toHaveFocus(),
    );
    expect(onConfirm).toHaveBeenCalledWith(SLOT);
  });

  it('asks for a reason and a new slot to reschedule', async () => {
    const onReschedule = vi.fn();
    renderFlow({ onReschedule, rescheduleReasons: ['Away'], officerSlot: SLOT });

    click('Request a different time');
    click('Request reschedule');
    const reason = screen.getByRole('combobox', { name: /Reason/ });
    expect(reason).toHaveFocus();
    expect(onReschedule).not.toHaveBeenCalled();

    fireEvent.change(reason, { target: { value: 'Away' } });
    fireEvent.click(screen.getByLabelText(/16 April 2026/));
    fireEvent.click(screen.getByLabelText(/^12:00 PM/));
    click('Request reschedule');
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Reschedule request sent' })).toHaveFocus(),
    );
    expect(onReschedule).toHaveBeenCalledWith({
      reason: 'Away',
      slot: { date: DATE, time: '12:00' },
    });
  });

  it('returns to where rescheduling started', () => {
    renderFlow({ onReschedule: vi.fn(), initialStep: 'confirmed', initialSlot: SLOT });
    click('Reschedule');
    click('Keep current slot');

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Inspection scheduled');
  });

  it.each([
    ['notification', InspectionSlotNotification],
    ['slot selection', InspectionSlotSelection],
    ['confirmation', InspectionSlotConfirmation],
    ['confirmed', InspectionSlotConfirmed],
    ['reschedule', InspectionSlotReschedule],
    ['auto-scheduled', InspectionSlotAutoScheduled],
  ])('has no accessibility violations on %s', async (_, Screen) => {
    const { container } = render(<Screen />);

    // The portal header has its own test, and leaving it out keeps this fast.
    expect(await axe(container.querySelector('main')!)).toHaveNoViolations();
  });
});
