import { act, fireEvent, render, renderHook, screen, within } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import DistrictWebsite from '@/components/blocks/district-website/page';
import FundDashboard from '@/components/blocks/fund-dashboard/page';
import { formatCrore, shareOf } from '@/components/blocks/fund-dashboard/utils';
import { EscalationList } from '@/components/blocks/grievance-dashboard/escalation-list';
import GrievanceDashboard from '@/components/blocks/grievance-dashboard/page';
import MunicipalWebsite from '@/components/blocks/municipal-website/page';
import NoticeBoard from '@/components/blocks/notice-board/page';
import { isClosed } from '@/components/blocks/notice-board/utils';
import SchemeDashboard from '@/components/blocks/scheme-dashboard/page';
import { percentOf } from '@/components/blocks/scheme-dashboard/utils';
import SchemeWebsite from '@/components/blocks/scheme-website/page';
import ServiceCentreDashboard from '@/components/blocks/service-centre-dashboard/page';
import { useTokenQueue } from '@/components/blocks/service-centre-dashboard/use-token-queue';

import type { INotice } from '@/components/blocks/notice-board/types';
import type { IToken } from '@/components/blocks/service-centre-dashboard/types';

// Chart.js needs a canvas, which jsdom does not have.
vi.mock('@/components/ui/chart', () => ({
  Chart: ({ title }: { title: string }) => <figure aria-label={title} />,
}));

/** Does nothing. */
const noop = () => {};

beforeAll(() => {
  // jsdom has no layout, so nothing ever resizes.
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = noop;
      unobserve = noop;
      disconnect = noop;
    },
  );
});

/** Picks an option in a labelled select. */
const choose = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe('every page', () => {
  it.each([
    ['scheme dashboard', SchemeDashboard],
    ['grievance dashboard', GrievanceDashboard],
    ['service centre dashboard', ServiceCentreDashboard],
    ['fund dashboard', FundDashboard],
    ['municipal website', MunicipalWebsite],
    ['district website', DistrictWebsite],
    ['scheme website', SchemeWebsite],
    ['notice board', NoticeBoard],
  ])('%s has one h1 and no accessibility errors', async (_name, Page) => {
    const { container } = render(<Page />);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('scheme dashboard', () => {
  it('works out progress, also without a target', () => {
    expect(percentOf({ enrolled: 62, target: 100 })).toBe(62);
    expect(percentOf({ enrolled: 5, target: 0 })).toBe(0);
  });

  it('shows the state chosen on the map, and its row in the table', () => {
    render(<SchemeDashboard />);
    const table = screen.getByRole('table', { name: /Enrolment by state/ });
    expect(within(table).queryByText('Kerala')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Kerala/ }));
    expect(screen.getByText(/Kerala: 3,18,000 of 3,40,000 enrolled \(94%\)/)).toBeInTheDocument();
    expect(within(table).getByText('Kerala')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.getByText('Choose a state to see its figures.')).toBeInTheDocument();
  });
});

describe('service centre dashboard', () => {
  const TOKENS: IToken[] = [
    { id: 'A-1', service: 'Tax', takenAt: '10:00 am', status: 'serving' },
    { id: 'A-2', service: 'Tax', takenAt: '10:01 am', status: 'waiting' },
    { id: 'A-3', service: 'Pension', takenAt: '10:02 am', status: 'waiting', priority: true },
  ];

  it('calls priority tokens first and counts only the people served', () => {
    const { result } = renderHook(() => useTokenQueue(TOKENS));
    expect(result.current.waiting.map(({ id }) => id)).toEqual(['A-3', 'A-2']);

    act(() => result.current.finish('done', true));
    expect(result.current.current?.id).toBe('A-3');
    act(() => result.current.finish('no-show', false));
    expect(result.current.current).toBeUndefined();
    expect(result.current.doneCount).toBe(1);

    act(() => result.current.finish('done', true));
    expect(result.current.current?.id).toBe('A-2');
    expect(result.current.waiting).toEqual([]);
  });

  it('names the next token on the button', () => {
    render(<ServiceCentreDashboard />);
    fireEvent.click(screen.getByRole('button', { name: 'Call A-017' }));
    expect(screen.getByRole('button', { name: 'Call A-015' })).toBeInTheDocument();
  });

  it('shows everyone again when the last token of the chosen service is called', () => {
    render(<ServiceCentreDashboard />);
    choose('Service', 'Pension');
    expect(screen.getAllByRole('row')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'Call A-017' }));
    expect(screen.getAllByRole('row')).toHaveLength(5);
  });
});

describe('fund and grievance dashboards', () => {
  it('writes amounts in crore and shares without dividing by zero', () => {
    expect(formatCrore(1250.5)).toBe('₹1,250.5 crore');
    expect(shareOf(38, 90)).toBe(42);
    expect(shareOf(0, 0)).toBe(0);
  });

  it('says so when nothing is past its limit', () => {
    render(<EscalationList grievances={[]} />);
    expect(screen.getByText('Nothing is past its time limit.')).toBeInTheDocument();
  });
});

describe('websites', () => {
  it('shows the ward of the chosen area', () => {
    render(<MunicipalWebsite />);
    choose('Area', 'w5|Lake View');
    expect(screen.getByRole('heading', { name: 'Ward 5, Lake View' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Call the ward office/ })).toHaveAttribute(
      'href',
      'tel:0000200105',
    );
  });

  it('finds an office by place', () => {
    render(<DistrictWebsite />);
    const search = screen.getByRole('searchbox', { name: 'Search offices' });
    fireEvent.change(search, { target: { value: 'rampur' } });
    expect(screen.getByText('Showing 1 of 5 offices')).toBeInTheDocument();
    fireEvent.change(search, { target: { value: 'zzz' } });
    expect(screen.getByText(/No offices match/)).toBeInTheDocument();
  });

  it('keeps a notice open on its last day', () => {
    const notice = { closes: '2026-04-16' } as INotice;
    expect(isClosed(notice, '2026-04-16')).toBe(false);
    expect(isClosed(notice, '2026-04-17')).toBe(true);
    expect(isClosed({} as INotice, '2026-04-17')).toBe(false);
  });

  it('hides closed notices until asked, and filters by type', () => {
    render(<NoticeBoard />);
    expect(screen.getByText('Showing 5 of 6 notices')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Show more' }));
    expect(screen.getByText('Showing 6 of 6 notices')).toBeInTheDocument();

    choose('Type', 'tender');
    expect(screen.getByText('Showing 2 of 2 notices')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('checkbox', { name: /closed notices/ }));
    expect(screen.getByText('Showing 3 of 3 notices')).toBeInTheDocument();
    expect(screen.getByText('Closed on 30 Mar 2026')).toBeInTheDocument();
  });
});
