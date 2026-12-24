import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  ConsentItemDefault,
  ConsentItemError,
  ConsentItemPurpose,
  ConsentItemStatus,
} from '@/components/examples/consent-item-demo';
import { ConsentItem, ConsentList } from '@/components/ui/consent-item';

const PARTS = [
  { value: 'a', label: 'Aadhaar Card' },
  { value: 'b', label: 'PAN' },
];

describe('ConsentItem', () => {
  it('starts with nothing ticked', () => {
    render(<ConsentItemDefault />);
    for (const box of screen.getAllByRole('checkbox')) expect(box).not.toBeChecked();
  });

  it('names, describes and marks a required checkbox', () => {
    render(<ConsentItemError />);
    const box = screen.getByRole('checkbox', { name: 'Income records' });

    expect(box).toBeRequired();
    expect(box).toBeInvalid();
    expect(box).toHaveAccessibleDescription(
      'From the Income Tax Department Tick this to continue with your application.',
    );
  });

  it('ticks all sub-items at once and shows a partial choice', () => {
    const onValueChange = vi.fn();
    render(
      <ConsentList aria-label='Data' onValueChange={onValueChange}>
        <ConsentItem title='Documents' subItems={PARTS} />
      </ConsentList>,
    );
    const all = screen.getByRole('checkbox', { name: 'Select all Documents' });

    fireEvent.click(screen.getByRole('checkbox', { name: 'PAN' }));
    expect(all).toHaveAttribute('aria-checked', 'mixed');
    fireEvent.click(all);
    expect(onValueChange).toHaveBeenLastCalledWith(['a', 'b']);
    expect(all).toBeChecked();
    fireEvent.click(all);
    expect(onValueChange).toHaveBeenLastCalledWith([]);
  });

  it('hides the sub-items, but not while one has an error', () => {
    const { rerender } = render(
      <ConsentList aria-label='Data'>
        <ConsentItem title='Documents' subItems={PARTS} />
      </ConsentList>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Documents' }));
    expect(screen.queryByRole('checkbox', { name: 'PAN' })).not.toBeInTheDocument();

    rerender(
      <ConsentList aria-label='Data'>
        <ConsentItem title='Documents' subItems={[{ ...PARTS[1], error: 'Needed.' }]} />
      </ConsentList>,
    );
    expect(screen.getByRole('checkbox', { name: 'PAN' })).toHaveAccessibleDescription('Needed.');
  });

  it('shows a status in place of the checkbox', () => {
    render(<ConsentItemStatus />);

    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    const list = screen.getByRole('list', { name: 'Documents' });
    expect(within(list).getByText('Not shared')).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <>
        <ConsentItemDefault />
        <ConsentItemPurpose />
        <ConsentItemError />
        <ConsentItemStatus />
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
