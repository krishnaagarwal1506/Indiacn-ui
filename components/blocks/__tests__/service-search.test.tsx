import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { filterServices, ServiceResults } from '@/components/blocks/service-search/service-results';
import { ServiceSearchBox } from '@/components/blocks/service-search/service-search-box';
import {
  ServiceSearchBrowse,
  ServiceSearchEmpty,
  ServiceSearchResultsDemo,
  ServiceSearchSuggestions,
} from '@/components/examples/blocks/service-search-demo';

import type { IService, IServiceFilters } from '@/components/blocks/service-search/types';

/** A service with only the fields a test cares about. */
const service = (id: string, overrides: Partial<IService> = {}): IService => ({
  id,
  name: id,
  department: 'Revenue',
  href: `/services/${id}`,
  applyHref: `/apply/${id}`,
  fee: 0,
  time: '1 day',
  days: 1,
  ...overrides,
});

const SERVICES = [
  service('Income', { kind: 'Certificates', state: 'Goa', days: 0 }),
  service('Land', { kind: 'Records', fee: 50, days: 20 }),
  service('Pension', { kind: 'Schemes', department: 'Welfare', days: undefined }),
];

const FILTERS: IServiceFilters = {
  kind: 'all',
  state: '',
  departments: [],
  fee: 'all',
  time: 'any',
  sort: 'relevance',
};

/** Ids left after filtering. */
const idsFor = (changes: Partial<IServiceFilters>) =>
  filterServices(SERVICES, { ...FILTERS, ...changes }).map(({ id }) => id);

describe('filterServices', () => {
  it('filters by each facet', () => {
    expect(idsFor({ fee: 'paid' })).toEqual(['Land']);
    expect(idsFor({ departments: ['Welfare'] })).toEqual(['Pension']);
    expect(idsFor({ kind: 'Certificates' })).toEqual(['Income']);
  });

  it('keeps services of every state when a state is chosen', () => {
    expect(idsFor({ state: 'Kerala' })).toEqual(['Land', 'Pension']);
  });

  it('leaves out a varying delivery time once a limit is set', () => {
    expect(idsFor({ time: 'month' })).toEqual(['Income', 'Land']);
    expect(idsFor({ time: 'same-day' })).toEqual(['Income']);
  });

  it('sorts without changing the list it was given', () => {
    expect(idsFor({ sort: 'fee' })).toEqual(['Income', 'Pension', 'Land']);
    expect(SERVICES[1].id).toBe('Land');
  });
});

describe('ServiceSearchBox', () => {
  it('hands the trimmed query to onSearch', () => {
    const handleSearch = vi.fn();
    render(<ServiceSearchBox action='/search' onSearch={handleSearch} />);
    const field = screen.getByLabelText('Search for a service');
    fireEvent.change(field, { target: { value: ' income ' } });
    fireEvent.submit(screen.getByRole('search'));

    expect(handleSearch).toHaveBeenCalledWith('income');
    expect(screen.getByRole('search')).toHaveAttribute('action', '/search');
  });

  it('announces the number of suggestions and reports the chosen one', () => {
    const handleSelect = vi.fn();
    const income = { id: 'income', label: 'Income Certificate', detail: 'Revenue' };
    render(
      <ServiceSearchBox
        action='/search'
        suggestions={[income, { id: 'pan', label: 'PAN Card' }]}
        onSuggestionSelect={handleSelect}
      />,
    );
    const field = screen.getByRole('combobox');
    fireEvent.change(field, { target: { value: 'income' } });
    expect(screen.getByText('1 suggestion')).toHaveAttribute('role', 'status');

    fireEvent.click(screen.getByRole('option'));
    expect(handleSelect).toHaveBeenCalledWith(income);
    expect(field).toHaveValue('Income Certificate');
  });
});

describe('ServiceResults', () => {
  it('announces the new count politely when a filter changes', () => {
    const handleFilters = vi.fn();
    render(<ServiceResults services={SERVICES} onFiltersChange={handleFilters} />);
    const count = screen.getByText('3 services found').parentElement;
    expect(count).toHaveAttribute('aria-live', 'polite');

    fireEvent.click(screen.getByRole('radio', { name: 'Paid only' }));
    expect(count).toHaveTextContent('1 service found');
    expect(handleFilters).toHaveBeenCalledWith(expect.objectContaining({ fee: 'paid' }));
  });

  it('filters by chip and shows the count of each', () => {
    render(<ServiceResults services={SERVICES} />);
    fireEvent.click(screen.getByRole('radio', { name: 'Schemes · 1' }));

    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Apply for Pension' })).toHaveAttribute(
      'href',
      '/apply/Pension',
    );
  });

  it('offers to clear filters that match nothing', () => {
    render(
      <ServiceResults
        services={SERVICES}
        defaultFilters={{ fee: 'paid', state: 'Goa', time: 'same-day' }}
      />,
    );
    expect(screen.getByText('No services match these filters')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(screen.getByText('3 services found')).toBeInTheDocument();
  });

  it('has the same filters in a drawer, and keeps the count exposed behind it', () => {
    render(<ServiceResults services={SERVICES} />);
    fireEvent.click(screen.getByRole('button', { name: 'Filters' }));
    const drawer = within(screen.getByRole('dialog', { name: 'Filters' }));
    fireEvent.click(drawer.getByRole('checkbox', { name: 'Welfare' }));

    expect(drawer.getByRole('button', { name: 'Show 1 service' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('1 service found');
  });

  it('pages through the results and moves focus to the list heading', async () => {
    render(<ServiceResults services={SERVICES} pageSize={2} />);
    expect(screen.queryByText('Pension')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: 'Page 2' }));

    expect(screen.getByText('Pension')).toBeInTheDocument();
    await act(() => new Promise(resolve => requestAnimationFrame(resolve)));
    expect(screen.getByRole('heading', { name: 'Services, page 2 of 2' })).toHaveFocus();
  });
});

describe('service-search screens', () => {
  it('offers other words and services when nothing is found', () => {
    render(<ServiceSearchEmpty />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('xyz123');
    expect(screen.getByRole('link', { name: 'Browse all services' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Income & Asset Certificate' })).toBeInTheDocument();
  });

  it('opens with suggestions', () => {
    render(<ServiceSearchSuggestions />);
    expect(screen.getAllByRole('option')).toHaveLength(4);
  });

  it.each([
    ['browse', ServiceSearchBrowse],
    ['results', ServiceSearchResultsDemo],
    ['empty', ServiceSearchEmpty],
  ])('has no accessibility violations: %s', async (_, Screen) => {
    render(<Screen />);
    // The header has its own tests.
    expect(await axe(screen.getByRole('main'))).toHaveNoViolations();
  });
});
