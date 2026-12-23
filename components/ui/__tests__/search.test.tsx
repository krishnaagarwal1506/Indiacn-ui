import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Mic } from 'lucide-react';
import { ChangeEvent, createRef, FormEvent, useState } from 'react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  matchesSearch,
  Search,
  SearchActionButton,
  SearchButton,
  type ISearchOption,
} from '@/components/ui/search';

/** Radix Popper measures with ResizeObserver, which jsdom lacks. */
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeAll(() => {
  globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;
});

const FRUITS: ISearchOption[] = [
  { value: 'apple', label: 'Apple' },
  { value: 'pineapple', label: 'Pineapple' },
  { value: 'green-apple', label: 'Green Apple' },
  { value: 'banana', label: 'Banana' },
];

/** Controlled search that mirrors its value into the page. */
function Controlled({
  onSelect,
  options,
}: {
  onSelect?: (option: ISearchOption) => void;
  options?: ISearchOption[];
}) {
  const [value, setValue] = useState('');
  const handleSelect = (option: ISearchOption) => {
    setValue(option.label);
    onSelect?.(option);
  };
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => setValue(event.target.value);
  const handleClear = () => setValue('');
  return (
    <>
      <Search
        aria-label='Fruit'
        value={value}
        options={options}
        onChange={handleChange}
        onClear={handleClear}
        onSelect={handleSelect}
      />
      <output>{value}</output>
    </>
  );
}

/** Text of every visible result row. */
const optionNames = () => screen.getAllByRole('option').map(option => option.textContent);

describe('matchesSearch', () => {
  it('contains matches anywhere, case-insensitive', () => {
    expect(matchesSearch('Pineapple', 'APP', 'contains')).toBe(true);
    expect(matchesSearch('Banana', 'app', 'contains')).toBe(false);
  });

  it('starts-with matches the start of the label only', () => {
    expect(matchesSearch('Apple', 'ap', 'starts-with')).toBe(true);
    expect(matchesSearch('Pineapple', 'ap', 'starts-with')).toBe(false);
  });

  it('starts-with-term needs every typed word to start a word of the label', () => {
    expect(matchesSearch('Green Apple', 'ap', 'starts-with-term')).toBe(true);
    expect(matchesSearch('Green Apple', 'gr ap', 'starts-with-term')).toBe(true);
    expect(matchesSearch('Green Apple', 'gr ba', 'starts-with-term')).toBe(false);
    expect(matchesSearch('Pineapple', 'ap', 'starts-with-term')).toBe(false);
  });

  it('none and an empty query match everything', () => {
    expect(matchesSearch('Banana', 'zz', 'none')).toBe(true);
    expect(matchesSearch('Banana', '  ', 'contains')).toBe(true);
  });
});

describe('Search', () => {
  it('renders a searchbox that takes typing (uncontrolled)', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Search aria-label='Search' defaultValue='Pa' onChange={onChange} />);
    const input = screen.getByRole('searchbox', { name: 'Search' });
    expect(input).toHaveValue('Pa');
    await user.type(input, 'n');
    expect(input).toHaveValue('Pan');
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('follows a controlled value', async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    await user.type(screen.getByRole('searchbox'), 'kiwi');
    expect(screen.getByRole('searchbox')).toHaveValue('kiwi');
    expect(document.querySelector('output')).toHaveTextContent('kiwi');
  });

  it('ties the visible label to the input', () => {
    render(<Search label='Find a service' />);
    expect(screen.getByRole('searchbox', { name: 'Find a service' })).toBeInTheDocument();
  });

  it('shows the clear button only with text, and clearing empties and refocuses', async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    render(<Search aria-label='Search' onClear={onClear} />);
    expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument();
    const input = screen.getByRole('searchbox');
    await user.type(input, 'abc');
    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument();
  });

  it('clears a controlled value through onClear', async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    await user.type(screen.getByRole('searchbox'), 'abc');
    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(screen.getByRole('searchbox')).toHaveValue('');
  });

  it('hides the clear button for a controlled value without onClear', () => {
    render(<Search aria-label='Search' value='abc' onChange={vi.fn()} />);
    expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument();
  });

  it('shows a labelled spinner while loading', () => {
    const { rerender } = render(<Search aria-label='Search' />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    rerender(<Search aria-label='Search' loading />);
    expect(screen.getByRole('status')).toHaveTextContent('Searching...');
  });

  it('renders actions before the clear button and the search button last', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(
      <Search
        aria-label='Search'
        defaultValue='x'
        actions={
          <SearchActionButton aria-label='Voice search'>
            <Mic aria-hidden />
          </SearchActionButton>
        }
        trailing={<SearchButton aria-label='Submit search' onClick={onSearch} />}
      />,
    );
    const names = screen.getAllByRole('button').map(button => button.getAttribute('aria-label'));
    expect(names).toEqual(['Voice search', 'Clear search', 'Submit search']);
    const submit = screen.getByRole('button', { name: 'Submit search' });
    expect(submit).toHaveAttribute('type', 'submit');
    await user.click(submit);
    expect(onSearch).toHaveBeenCalledTimes(1);
    submit.focus();
    await user.keyboard('{Enter}');
    expect(onSearch).toHaveBeenCalledTimes(2);
  });

  it('hides the clear button while disabled', () => {
    render(<Search aria-label='Search' defaultValue='abc' disabled />);
    expect(screen.getByRole('searchbox')).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument();
  });

  it('forwards ref to the input and still refocuses it after clearing', async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLInputElement>();
    render(<Search aria-label='Search' ref={ref} defaultValue='abc' />);
    const input = screen.getByRole('searchbox');
    expect(ref.current).toBe(input);
    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
  });

  it('submits its form from the search button', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
    render(
      <form role='search' onSubmit={onSubmit}>
        <Search aria-label='Search' trailing={<SearchButton aria-label='Submit search' />} />
      </form>,
    );
    await user.click(screen.getByRole('button', { name: 'Submit search' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('applies the size classes', () => {
    const { container, rerender } = render(<Search aria-label='Search' />);
    const field = () => container.querySelector('[data-slot=search]');
    expect(field()).toHaveClass('h-10');
    rerender(<Search aria-label='Search' size='s' />);
    expect(field()).toHaveClass('h-8');
    rerender(<Search aria-label='Search' size='l' />);
    expect(field()).toHaveClass('h-12');
  });
});

describe('Search results', () => {
  it('is a combobox that opens with matches while typing', async () => {
    const user = userEvent.setup();
    render(<Search aria-label='Fruit' options={FRUITS} />);
    const input = screen.getByRole('combobox', { name: 'Fruit' });
    expect(input).toHaveAttribute('aria-expanded', 'false');
    await user.type(input, 'app');
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(input).toHaveAttribute('aria-controls', screen.getByRole('listbox').id);
    expect(optionNames()).toEqual(['Apple', 'Pineapple', 'Green Apple']);
    expect(input).toHaveFocus();
  });

  it.each([
    ['contains', 'app', ['Apple', 'Pineapple', 'Green Apple']],
    ['starts-with', 'app', ['Apple']],
    ['starts-with-term', 'app', ['Apple', 'Green Apple']],
    ['none', 'zzz', ['Apple', 'Pineapple', 'Green Apple', 'Banana']],
  ] as const)('filters with %s', async (filter, query, expected) => {
    const user = userEvent.setup();
    render(<Search aria-label='Fruit' options={FRUITS} filter={filter} />);
    await user.type(screen.getByRole('combobox'), query);
    expect(optionNames()).toEqual(expected);
  });

  it('marks the matched text in bold', async () => {
    const user = userEvent.setup();
    render(<Search aria-label='Fruit' options={FRUITS} filter='starts-with-term' />);
    await user.type(screen.getByRole('combobox'), 'ap');
    const marks = [...screen.getByRole('listbox').querySelectorAll('strong')];
    expect(marks.map(mark => mark.textContent)).toEqual(['Ap', 'Ap']);
  });

  it('marks terms after whitespace in any script, not after punctuation', async () => {
    const user = userEvent.setup();
    const options = [
      { value: 'aadhaar', label: 'आधार कार्ड' },
      { value: 'mail', label: 'Mail e-mail' },
    ];
    render(<Search aria-label='Service' options={options} filter='starts-with-term' />);
    await user.type(screen.getByRole('combobox'), 'का');
    const marks = [...screen.getByRole('listbox').querySelectorAll('strong')];
    expect(marks.map(mark => mark.textContent)).toEqual(['का']);
    await user.clear(screen.getByRole('combobox'));
    await user.type(screen.getByRole('combobox'), 'ma');
    // The filter splits words on whitespace, so the "ma" in "e-mail" isn't a word start.
    const words = [...screen.getByRole('listbox').querySelectorAll('strong')];
    expect(words.map(mark => mark.textContent)).toEqual(['Ma']);
  });

  it('says "No results found" in a live region that is in the page before it changes', async () => {
    const user = userEvent.setup();
    render(<Search aria-label='Fruit' options={FRUITS} />);
    const status = screen.getByRole('status');
    expect(status).toBeEmptyDOMElement();
    const input = screen.getByRole('combobox');
    await user.type(input, 'kiwi');
    expect(status).toHaveTextContent('No results found');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  it('moves with ArrowDown and ArrowUp, and Enter selects', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<Controlled options={FRUITS} onSelect={onSelect} />);
    const input = screen.getByRole('combobox');
    await user.type(input, 'app');
    await user.keyboard('{ArrowDown}');
    await waitFor(() => expect(screen.getByRole('option', { name: 'Apple' })).toHaveFocus());
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('option', { name: 'Pineapple' })).toHaveFocus();
    await user.keyboard('{ArrowUp}{ArrowUp}');
    expect(input).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    await waitFor(() => expect(screen.getByRole('option', { name: 'Apple' })).toHaveFocus());
    await user.keyboard('{ArrowDown}{Enter}');
    expect(onSelect).toHaveBeenCalledWith(FRUITS[1]);
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
    expect(input).toHaveValue('Pineapple');
    expect(input).toHaveFocus();
  });

  it('leaves the list from the field with Tab and Shift+Tab', async () => {
    const user = userEvent.setup();
    render(<Search aria-label='Fruit' options={FRUITS} />);
    const input = screen.getByRole('combobox');
    await user.type(input, 'app');
    await user.keyboard('{ArrowDown}');
    const apple = await screen.findByRole('option', { name: 'Apple' });
    await waitFor(() => expect(apple).toHaveFocus());
    // Shift+Tab stops on the field and closes the list.
    expect(fireEvent.keyDown(apple, { key: 'Tab', shiftKey: true })).toBe(false);
    expect(input).toHaveFocus();
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
    // Tab also returns to the field, then lets the browser move on from there.
    await user.type(input, 'l');
    await user.keyboard('{ArrowDown}');
    const option = await screen.findByRole('option', { name: 'Apple' });
    await waitFor(() => expect(option).toHaveFocus());
    expect(fireEvent.keyDown(option, { key: 'Tab' })).toBe(true);
    expect(input).toHaveFocus();
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
  });

  it('puts the chosen label in an uncontrolled field on click', async () => {
    const user = userEvent.setup();
    render(<Search aria-label='Fruit' options={FRUITS} />);
    const input = screen.getByRole('combobox');
    await user.type(input, 'ban');
    await user.click(screen.getByRole('option', { name: 'Banana' }));
    expect(input).toHaveValue('Banana');
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
  });

  it('closes with Escape and gives focus back to the field', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Search aria-label='Fruit' options={FRUITS} onOpenChange={onOpenChange} />);
    const input = screen.getByRole('combobox');
    await user.type(input, 'app');
    await user.keyboard('{ArrowDown}');
    await waitFor(() => expect(screen.getByRole('option', { name: 'Apple' })).toHaveFocus());
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
    expect(input).toHaveFocus();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    // Typing again reopens it.
    await user.type(input, 'l');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('respects a controlled open prop', async () => {
    const user = userEvent.setup();
    render(<Search aria-label='Fruit' options={FRUITS} open={false} />);
    await user.type(screen.getByRole('combobox'), 'app');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});

describe('Search accessibility', () => {
  it('has no axe violations for a labelled field with actions and loading', async () => {
    const { container } = render(
      <Search
        label='Search'
        defaultValue='pass'
        loading
        actions={
          <SearchActionButton aria-label='Voice search'>
            <Mic aria-hidden />
          </SearchActionButton>
        }
        trailing={<SearchButton aria-label='Submit search' />}
      />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no axe violations with the results list open', async () => {
    const user = userEvent.setup();
    const { baseElement } = render(<Search label='Fruit' options={FRUITS} />);
    await user.type(screen.getByRole('combobox'), 'app');
    expect(await axe(baseElement, { rules: { region: { enabled: false } } })).toHaveNoViolations();
  });
});
