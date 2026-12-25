import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  ConsultationBooking,
  type IBookingResult,
  type IConsultationBookingProps,
} from '@/components/blocks/consultation-booking/consultation-booking';
import {
  ConsultationBookingConfirmed,
  ConsultationBookingProviders,
  ConsultationBookingReschedule,
  ConsultationBookingSlot,
  ConsultationBookingSummary,
} from '@/components/examples/blocks/consultation-booking-demo';

import type { IBookingProvider } from '@/components/blocks/consultation-booking/types';

// Radix measures the radio with this, and jsdom does not have it.
beforeAll(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

const MONDAY = new Date(2026, 3, 13);
const DAYS = [
  { date: MONDAY, slots: [{ time: '09:00', available: 3 }] },
  { date: new Date(2026, 3, 14), slots: [{ time: '09:00', available: 1 }] },
];

const PROVIDERS: IBookingProvider[] = [
  { id: 'a', name: 'Adv. M. Sharma', speciality: 'Family Law', office: 'Room 12', days: DAYS },
  { id: 'b', name: 'Adv. P. Nair', speciality: 'Labour Law', office: 'Room 3', days: [] },
];

const SLOT = { date: MONDAY, time: '09:00' };

/** The page heading. Cheaper than a role query, which walks every slot. */
const heading = () => document.querySelector('h1');

/** Renders the flow with the props a test cares about. */
const renderFlow = (props: Partial<IConsultationBookingProps> = {}) => {
  const onConfirm = vi.fn((): IBookingResult => ({ reference: 'APPT-1' }));
  render(
    <ConsultationBooking
      providers={PROVIDERS}
      authority='Legal Services, Pune'
      today={MONDAY}
      header={null}
      onConfirm={onConfirm}
      {...props}
    />,
  );
  return onConfirm;
};

const AT_SUMMARY = {
  initialStep: 'summary',
  initialProviderId: 'a',
  initialSlot: SLOT,
} as const;

describe('ConsultationBooking', () => {
  it('goes from provider to slot to summary, moving focus to each heading', () => {
    renderFlow();
    fireEvent.click(screen.getByLabelText('Select Adv. M. Sharma'));
    expect(heading()).toHaveFocus();

    fireEvent.click(screen.getByLabelText(/Mon 13 Apr, 9:00 AM/));
    fireEvent.click(screen.getByText('Continue'));
    expect(heading()).toHaveTextContent('Confirm appointment');
    expect(heading()).toHaveFocus();
    expect(screen.getByText(/9:00 AM to 9:30 AM/)).toBeInTheDocument();
  });

  it('books the slot and moves focus to the confirmation', async () => {
    const onConfirm = renderFlow(AT_SUMMARY);
    fireEvent.click(screen.getByText('Confirm booking'));

    expect(await screen.findByText('APPT-1')).toBeInTheDocument();
    await waitFor(() => expect(heading()).toHaveFocus());
    expect(heading()).toHaveTextContent('Appointment confirmed');
    expect(onConfirm).toHaveBeenCalledWith({ provider: PROVIDERS[0], slot: SLOT });
  });

  it('cannot select a provider without slots', () => {
    renderFlow();
    expect(screen.getByRole('button', { name: 'Select Adv. P. Nair' })).toBeDisabled();
  });

  it('books once while the request is running', async () => {
    let finish: (result: IBookingResult) => void = () => {};
    const onConfirm = vi.fn(() => new Promise<IBookingResult>(resolve => (finish = resolve)));
    renderFlow({ ...AT_SUMMARY, onConfirm });
    const confirm = screen.getByRole('button', { name: 'Confirm booking' });
    fireEvent.click(confirm);
    fireEvent.click(confirm);

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(confirm).toHaveAttribute('aria-busy', 'true');
    await act(async () => finish({ reference: 'APPT-2' }));
    expect(screen.getByText('APPT-2')).toBeInTheDocument();
  });

  it('shows the returned error and stays on the summary', async () => {
    renderFlow({ ...AT_SUMMARY, onConfirm: () => ({ error: 'This slot was just taken.' }) });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('This slot was just taken.');
    expect(screen.getByRole('button', { name: 'Choose different slot' })).toBeEnabled();
  });

  it('shows a message when the request throws', async () => {
    renderFlow({ ...AT_SUMMARY, onConfirm: () => Promise.reject(new Error('offline')) });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Please try again');
  });

  it('asks for a reason and a new slot before it sends a reschedule request', async () => {
    const onReschedule = vi.fn();
    renderFlow({
      ...AT_SUMMARY,
      initialStep: 'reschedule',
      initialBooking: { reference: 'APPT-1' },
      onReschedule,
    });
    const submit = screen.getByText('Request reschedule', { selector: 'button *' });
    fireEvent.click(submit);
    expect(screen.getByRole('radiogroup')).toHaveAccessibleDescription('Choose a reason');
    expect(screen.getByLabelText('Schedule conflict')).toHaveFocus();

    fireEvent.click(screen.getByLabelText('Schedule conflict'));
    fireEvent.click(submit);
    expect(screen.getByRole('group', { name: 'Select a new slot' })).toHaveFocus();
    expect(onReschedule).not.toHaveBeenCalled();

    fireEvent.click(screen.getByLabelText(/14 April 2026/));
    fireEvent.click(screen.getByLabelText(/^9:00 AM/));
    fireEvent.click(submit);
    await waitFor(() => expect(heading()).toHaveTextContent('Reschedule requested'));
    expect(onReschedule).toHaveBeenCalledWith(
      expect.objectContaining({
        original: SLOT,
        slot: { date: DAYS[1].date, time: '09:00' },
        reason: 'Schedule conflict',
        reference: 'APPT-1',
      }),
    );
  });

  it('cancels a reschedule without sending it', () => {
    const onReschedule = vi.fn();
    renderFlow({ ...AT_SUMMARY, initialStep: 'reschedule', onReschedule });
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(heading()).toHaveTextContent('Appointment confirmed');
    expect(onReschedule).not.toHaveBeenCalled();
  });

  it('pages through more than seven days', () => {
    render(<ConsultationBookingSlot />);
    fireEvent.click(screen.getByText('Next week'));

    expect(screen.getByText('20 Apr to 26 Apr')).toBeInTheDocument();
    expect(screen.getByText('Next week').closest('button')).toBeDisabled();
  });

  it.each([
    ['providers', ConsultationBookingProviders],
    ['pick slot', ConsultationBookingSlot],
    ['summary', ConsultationBookingSummary],
    ['confirmed', ConsultationBookingConfirmed],
    ['reschedule', ConsultationBookingReschedule],
  ])('has no accessibility violations: %s', async (_, Screen) => {
    render(<Screen />);
    // The header has its own tests.
    expect(await axe(screen.getByRole('main'))).toHaveNoViolations();
  });
});
