import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { ApplicationQueue } from '@/components/blocks/officer-dashboard/application-queue';
import { PageTitle } from '@/components/blocks/portal-shell/titles';
import { OfficerDashboardDefault } from '@/components/examples/blocks/officer-dashboard-demo';

import type { IQueueApplication } from '@/components/blocks/officer-dashboard/types';

// Chart.js needs a canvas, which jsdom does not have.
vi.mock('@/components/ui/chart', () => ({
  Chart: ({ title }: { title: string }) => <figure aria-label={title} />,
}));

/** Builds one application for the queue. */
const application = (
  id: string,
  daysLeft: number,
  receivedOn: string,
  status: IQueueApplication['status'] = 'new',
): IQueueApplication => ({
  id,
  daysLeft,
  receivedOn,
  status,
  applicant: `Applicant ${id}`,
  service: 'Income Certificate',
  href: `/${id}`,
});

const APPLICATIONS = [
  application('A-1', 5, '2026-04-01'),
  application('B-2', -1, '2026-04-03'),
  application('C-3', 1, '2026-04-02', 'in-review'),
  application('D-4', -9, '2026-03-01', 'approved'),
];

/** Renders the queue with sample props, plus overrides. */
const renderPage = (props: Partial<Parameters<typeof ApplicationQueue>[0]> = {}) =>
  render(
    <main id='main'>
      <PageTitle>Applications</PageTitle>
      <ApplicationQueue
        applications={APPLICATIONS}
        officers={[{ id: 'pn', name: 'Priya Nair' }]}
        onAssign={vi.fn()}
        {...props}
      />
    </main>,
  );

/** The reference in each row, in order. */
const references = () => [...document.querySelectorAll('tbody th')].map(cell => cell.textContent);
/** Clicks a control by its accessible name and waits for updates. */
const click = (name: string) =>
  act(async () => {
    fireEvent.click(screen.getByRole('button', { name }));
  });

describe('OfficerDashboard', () => {
  it('puts the most urgent first and decided ones last', () => {
    renderPage();

    expect(references()).toEqual(['B-2', 'C-3', 'A-1', 'D-4']);
    expect(screen.getByText('B-2').closest('tr')).toHaveTextContent('1 day overdueSLA breached');
    expect(screen.getByText('D-4').closest('tr')).toHaveTextContent('Decided');
    expect(screen.getByLabelText('Select D-4')).toBeDisabled();
  });

  it('sorts by a column and says so', async () => {
    renderPage();
    await click('Received');
    expect(references()).toEqual(['D-4', 'A-1', 'C-3', 'B-2']);
    expect(screen.getByRole('columnheader', { name: 'Received' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );

    await click('Received');
    expect(references()[0]).toBe('B-2');
  });

  it('searches and filters, and can show everything again', async () => {
    renderPage();
    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'in-review' } });
    expect(references()).toEqual(['C-3']);

    fireEvent.change(screen.getByLabelText('Search the queue'), { target: { value: 'zzz' } });
    expect(screen.getByRole('status')).toHaveTextContent('No applications match');
    await click('Show the full queue');
    expect(references()).toHaveLength(4);
  });

  it('pages through the queue and keeps focus on a working button', async () => {
    renderPage({ pageSize: 3 });
    expect(screen.getByRole('status')).toHaveTextContent('Showing 1 to 3 of 4 applications');
    screen.getByRole('button', { name: 'Next' }).focus();
    await click('Next');

    expect(references()).toEqual(['D-4']);
    expect(screen.getByRole('button', { name: 'Previous' })).toHaveFocus();
  });

  it('assigns the selected applications together', async () => {
    const onAssign = vi.fn();
    renderPage({ onAssign });
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select all on this page' }));
    expect(screen.getByRole('status')).toHaveTextContent('3 selected');

    await click('Assign');
    const dialog = within(screen.getByRole('dialog', { name: 'Assign 3 applications' }));
    const officer = dialog.getByLabelText(/Officer/);
    await click('Assign');
    expect(officer).toHaveFocus();
    expect(officer).toHaveAccessibleDescription('Choose an officer');
    expect(onAssign).not.toHaveBeenCalled();

    fireEvent.change(officer, { target: { value: 'pn' } });
    await click('Assign');
    expect(onAssign).toHaveBeenCalledWith(['A-1', 'B-2', 'C-3'], 'pn');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('3 applications assigned to Priya Nair.')).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Select A-1' })).not.toBeChecked();
  });

  it('keeps the dialog open when assigning fails', async () => {
    renderPage({ onAssign: async () => ({ error: 'Priya is on leave.' }) });
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select A-1' }));
    await click('Assign');
    fireEvent.change(screen.getByLabelText(/Officer/), { target: { value: 'pn' } });
    await click('Assign');

    expect(within(screen.getByRole('dialog')).getByRole('alert')).toHaveTextContent('on leave');
  });

  it('runs a row action and shows its message', async () => {
    const onSelect = vi.fn(() => ({ message: 'Documents asked for.' }));
    renderPage({ rowActions: [{ label: 'Ask for documents', onSelect }] });
    fireEvent.keyDown(screen.getByRole('button', { name: 'Actions for A-1' }), { key: 'Enter' });
    await act(async () => {
      fireEvent.click(screen.getByRole('menuitem', { name: 'Ask for documents' }));
    });

    expect(onSelect).toHaveBeenCalledWith(APPLICATIONS[0]);
    expect(screen.getByText('Documents asked for.')).toBeInTheDocument();
  });

  it('has no accessibility violations by default', async () => {
    renderPage({ pageSize: 2 });
    fireEvent.click(screen.getByLabelText('Select B-2'));
    expect(await axe(document.getElementById('main')!)).toHaveNoViolations();
  });

  it('has no accessibility violations in the assign dialog', async () => {
    renderPage();
    fireEvent.click(screen.getByLabelText('Select A-1'));
    await click('Assign');
    expect(await axe(screen.getByRole('dialog'))).toHaveNoViolations();
  });

  it('says when the queue is empty, without accessibility violations', async () => {
    renderPage({ applications: [] });
    expect(screen.getByText('No applications in your queue')).toBeInTheDocument();
    expect(await axe(document.getElementById('main')!)).toHaveNoViolations();
  });

  it('works out the sample figures from the queue', () => {
    render(<OfficerDashboardDefault />);
    const figures = within(screen.getByRole('group', { name: 'Key figures' }));

    expect(figures.getByText('SLA breached').closest('[data-slot]')).toBeInTheDocument();
    expect(figures.getAllByText('2').length).toBeGreaterThan(0);
    expect(screen.getByText('Showing 1 to 5 of 12 applications')).toBeInTheDocument();
  });
});
