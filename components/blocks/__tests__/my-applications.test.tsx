import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { ApplicationList } from '@/components/blocks/my-applications/application-list';
import { ApplicationStats } from '@/components/blocks/my-applications/application-stats';
import { NoApplications } from '@/components/blocks/my-applications/no-applications';
import { PageTitle } from '@/components/blocks/portal-shell/titles';
import { MyApplicationsDefault } from '@/components/examples/blocks/my-applications-demo';

import type { ICitizenApplication } from '@/components/blocks/my-applications/types';

const APPLICATIONS: ICitizenApplication[] = [
  { id: 'A-1', service: 'Income Certificate', department: 'Revenue', status: 'active' },
  { id: 'B-2', service: 'Ration Card', department: 'Food', status: 'needs-action' },
  { id: 'C-3', service: 'Caste Certificate', department: 'Welfare', status: 'completed' },
];

/** A row that shows every part. */
const FULL: ICitizenApplication = {
  id: 'F-9',
  service: 'Domicile Certificate',
  department: 'Revenue',
  status: 'needs-action',
  sla: { label: '4 days left', statusLabel: 'Action needed', status: 'error' },
  lastUpdated: '10 Apr 2026',
  issued: { on: '5 Mar 2026', validTill: '5 Mar 2027' },
  details: [{ label: 'Next step', value: 'Verification' }],
  action: { label: 'Action needed', actionLabel: 'Upload document', href: '#upload' },
  trackHref: '#track',
  downloadHref: '#download',
  defaultOpen: true,
};

/** Renders the totals and the list with sample props, plus overrides. */
const renderPage = (props: Partial<Parameters<typeof ApplicationList>[0]> = {}) =>
  render(
    <main id='main'>
      <PageTitle>My applications</PageTitle>
      <ApplicationStats applications={props.applications ?? APPLICATIONS} />
      <ApplicationList applications={APPLICATIONS} {...props} />
    </main>,
  );

/** Rows of the list on the page. */
const rows = () =>
  within(screen.getByRole('list', { name: 'Your applications' })).getAllByRole('heading');

describe('MyApplications', () => {
  it('counts the applications by status', () => {
    renderPage();
    const totals = within(screen.getByRole('group', { name: 'Totals' }));

    expect(totals.getByText('3')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Rejected/ })).toHaveTextContent('(0)');
  });

  it('filters by status and searches, and says how many are shown', () => {
    renderPage();
    fireEvent.click(screen.getByRole('radio', { name: /Completed/ }));
    expect(rows().map(row => row.textContent)).toEqual(['Caste Certificate']);

    fireEvent.click(screen.getByRole('radio', { name: /^All/ }));
    fireEvent.change(screen.getByLabelText('Search for applications'), {
      target: { value: 'certificate' },
    });
    expect(rows()).toHaveLength(2);
    expect(screen.getByRole('status')).toHaveTextContent('Showing 2 of 3 applications');
  });

  it('offers the full list when nothing matches', () => {
    renderPage({ defaultFilter: 'rejected' });
    fireEvent.click(screen.getByRole('button', { name: 'Show all applications' }));

    expect(rows()).toHaveLength(3);
    expect(screen.getByRole('status')).toHaveFocus();
  });

  it('has no selection without a bulk action', () => {
    renderPage();
    expect(screen.queryByRole('button', { name: 'Select several' })).not.toBeInTheDocument();
  });

  it('selects rows, keeps the hidden ones and passes them on', async () => {
    const onTrack = vi.fn();
    renderPage({ onTrack });
    fireEvent.click(screen.getByRole('button', { name: 'Select several' }));
    expect(screen.getByRole('button', { name: 'Track together' })).toBeDisabled();

    fireEvent.click(screen.getByRole('checkbox', { name: 'Select Ration Card, B-2' }));
    fireEvent.click(screen.getByRole('radio', { name: /Completed/ }));
    expect(screen.getByText('1 not shown by the filter')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select all shown' }));
    expect(screen.getByText('2 selected')).toBeInTheDocument();

    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Track together' })));
    expect(onTrack).toHaveBeenCalledWith(['B-2', 'C-3']);
  });

  it('is busy during a bulk action and shows its error', async () => {
    let finish: (result: { error: string }) => void = () => {};
    const onDownload = vi.fn(() => new Promise<{ error: string }>(resolve => (finish = resolve)));
    renderPage({ onDownload, defaultSelectedIds: ['A-1'] });
    const button = screen.getByRole('button', { name: 'Download all' });
    fireEvent.click(button);
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(onDownload).toHaveBeenCalledTimes(1);

    await act(async () => finish({ error: 'The service is down.' }));
    expect(screen.getByRole('alert')).toHaveTextContent('The service is down.');
  });

  it('has no accessibility violations by default', async () => {
    renderPage({ applications: [FULL], onTrack: vi.fn() });
    expect(await axe(document.getElementById('main')!)).toHaveNoViolations();
  });

  it('has no accessibility violations while selecting', async () => {
    renderPage({ applications: [FULL], onTrack: vi.fn(), defaultSelectedIds: ['F-9'] });
    expect(await axe(document.getElementById('main')!)).toHaveNoViolations();
  });

  it('suggests services when empty, without accessibility violations', async () => {
    render(
      <main id='main'>
        <PageTitle>My applications</PageTitle>
        <NoApplications
          startHref='#services'
          popularServices={[{ name: 'Caste Certificate', description: 'Proof', href: '#caste' }]}
        />
      </main>,
    );
    expect(screen.getByRole('link', { name: 'Start application' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Start now: Caste Certificate' })).toBeInTheDocument();
    expect(await axe(document.getElementById('main')!)).toHaveNoViolations();
  });

  it('counts the sample data as UX4G shows it', () => {
    render(<MyApplicationsDefault />);
    expect(screen.getByText('Showing 8 of 8 applications')).toBeInTheDocument();
  });
});
