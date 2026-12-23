import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  ResultListApplication,
  ResultListDocuments,
  ResultListGrievance,
  ResultListPayment,
  ResultListService,
} from '@/components/examples/result-list-demo';
import {
  ResultList,
  ResultListActions,
  ResultListDetail,
  ResultListDetails,
  ResultListHeader,
  ResultListItem,
  ResultListTitle,
  ResultListToggle,
} from '@/components/ui/result-list';

/** Renders one closed row. */
const renderRow = (props: Partial<Parameters<typeof ResultListItem>[0]> = {}) =>
  render(
    <ResultList aria-label='Results'>
      <ResultListItem {...props}>
        <ResultListHeader>
          <ResultListTitle>Ration card</ResultListTitle>
          <ResultListActions>
            <ResultListToggle />
          </ResultListActions>
        </ResultListHeader>
        <ResultListDetails>
          <ResultListDetail label='Officer'>Rahul Sharma</ResultListDetail>
        </ResultListDetails>
      </ResultListItem>
    </ResultList>,
  );

describe('ResultList', () => {
  it('is a named list with a heading in each row', () => {
    render(<ResultListApplication />);
    const list = screen.getByRole('list', { name: 'Applications' });

    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(2);
  });

  it('names each toggle after its row', () => {
    render(<ResultListApplication />);

    expect(
      screen.getByRole('button', { name: 'Toggle details Income certificate' }),
    ).toHaveAttribute('aria-expanded', 'true');
    expect(
      screen.getByRole('button', { name: 'Toggle details Domicile certificate' }),
    ).toHaveAttribute('aria-expanded', 'false');
  });

  it('shows and hides the details', () => {
    renderRow();
    const toggle = screen.getByRole('button', { name: 'Toggle details Ration card' });

    expect(toggle.tagName).toBe('BUTTON');
    expect(screen.queryByText('Rahul Sharma')).not.toBeInTheDocument();
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('term')).toHaveTextContent('Officer');
    expect(screen.getByRole('definition')).toHaveTextContent('Rahul Sharma');
  });

  it('can be controlled', () => {
    const onOpenChange = vi.fn();
    renderRow({ open: false, onOpenChange });
    fireEvent.click(screen.getByRole('button'));

    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByText('Rahul Sharma')).not.toBeInTheDocument();
  });

  it('has no accessibility violations in any of the five kinds', async () => {
    const { container } = render(
      <>
        <ResultListApplication />
        <ResultListDocuments />
        <ResultListService />
        <ResultListGrievance />
        <ResultListPayment />
      </>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
