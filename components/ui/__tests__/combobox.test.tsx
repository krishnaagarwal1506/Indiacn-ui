import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FormEvent, useState } from 'react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { Combobox } from '@/components/ui/combobox';

/** Radix Popper measures with ResizeObserver, which jsdom lacks. */
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeAll(() => {
  globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;
});

const STATES = [
  { value: 'AP', label: 'Andhra Pradesh' },
  { value: 'KA', label: 'Karnataka' },
  { value: 'KL', label: 'Kerala' },
  { value: 'MP', label: 'Madhya Pradesh', disabled: true },
  { value: 'TN', label: 'Tamil Nadu' },
];

/** Root-level function "field" should have a JSDoc comment */
const field = () => screen.getByRole<HTMLInputElement>('combobox');
/** Root-level function "rows" should have a JSDoc comment */
const rows = () => screen.queryAllByRole('option').map(row => row.textContent);
/** Label of the option `aria-activedescendant` points at. */
const active = () => {
  const id = field().getAttribute('aria-activedescendant');
  return id ? document.getElementById(id)?.textContent : null;
};

describe('Combobox, single', () => {
  it('opens on a click with every option and keeps focus in the input', async () => {
    render(<Combobox aria-label='State' options={STATES} />);
    expect(field()).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(field());

    expect(field()).toHaveAttribute('aria-expanded', 'true');
    expect(field()).toHaveFocus();
    expect(rows()).toHaveLength(5);
    expect(field().getAttribute('aria-controls')).toBe(screen.getByRole('listbox').id);
  });

  it('filters as you type and picks the first match with Enter', async () => {
    const onValueChange = vi.fn();
    render(<Combobox aria-label='State' options={STATES} onValueChange={onValueChange} />);
    await userEvent.type(field(), 'ker');

    expect(rows()).toEqual(['Kerala']);
    expect(active()).toBe('Kerala');
    await userEvent.keyboard('{Enter}');

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('KL');
    expect(field()).toHaveValue('Kerala');
    expect(field()).toHaveAttribute('aria-expanded', 'false');
    expect(field()).toHaveFocus();
  });

  it('supports the other filters', async () => {
    const { unmount } = render(
      <Combobox aria-label='State' options={STATES} filter='starts-with' />,
    );
    await userEvent.type(field(), 'pra');
    expect(rows()).toEqual([]);
    unmount();

    render(<Combobox aria-label='State' options={STATES} filter='starts-with-term' />);
    await userEvent.type(field(), 'pra');
    expect(rows()).toEqual(['Andhra Pradesh', 'Madhya Pradesh']);
  });

  it('moves with the arrow keys, skips disabled options and wraps', async () => {
    render(<Combobox aria-label='State' options={STATES} />);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    expect(active()).toBe('Andhra Pradesh');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    expect(active()).toBe('Tamil Nadu');
    await userEvent.keyboard('{ArrowDown}');
    expect(active()).toBe('Andhra Pradesh');
    await userEvent.keyboard('{ArrowUp}');
    expect(active()).toBe('Tamil Nadu');
  });

  it('opens on the chosen option', async () => {
    render(<Combobox aria-label='State' options={STATES} defaultValue='KL' />);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');

    expect(active()).toBe('Kerala');
    expect(screen.getByRole('option', { name: 'Kerala' })).toHaveAttribute('aria-selected', 'true');
  });

  it('picks with the mouse but not a disabled option', async () => {
    const onValueChange = vi.fn();
    render(<Combobox aria-label='State' options={STATES} onValueChange={onValueChange} />);
    await userEvent.click(field());
    await userEvent.click(screen.getByRole('option', { name: 'Madhya Pradesh' }));
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('option', { name: 'Tamil Nadu' }));

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('TN');
    expect(field()).toHaveValue('Tamil Nadu');
  });

  it('puts the chosen text back on Escape and on leaving', async () => {
    const onValueChange = vi.fn();
    render(
      <Combobox
        aria-label='State'
        options={STATES}
        defaultValue='KL'
        onValueChange={onValueChange}
      />,
    );
    await userEvent.type(field(), 'xyz');
    expect(field()).toHaveValue('Keralaxyz');
    await userEvent.keyboard('{Escape}');
    expect(field()).toHaveValue('Kerala');
    expect(field()).toHaveAttribute('aria-expanded', 'false');

    await userEvent.type(field(), 'q');
    await userEvent.tab();
    expect(field()).toHaveValue('Kerala');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('clears the choice when the text is deleted', async () => {
    const onValueChange = vi.fn();
    render(
      <Combobox
        aria-label='State'
        options={STATES}
        defaultValue='KL'
        onValueChange={onValueChange}
      />,
    );
    await userEvent.clear(field());
    await userEvent.tab();

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('');
    expect(field()).toHaveValue('');
  });

  it('says when nothing matches', async () => {
    render(<Combobox aria-label='State' options={STATES} emptyText='No state found' />);
    await userEvent.type(field(), 'zzz');

    expect(screen.getByRole('status')).toHaveTextContent('No state found');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('follows a controlled value that the parent may refuse', async () => {
    render(<Combobox aria-label='State' options={STATES} value='KA' />);
    await userEvent.click(field());
    await userEvent.click(screen.getByRole('option', { name: 'Kerala' }));

    expect(field()).toHaveValue('Karnataka');
  });

  it('does not open when disabled', async () => {
    render(<Combobox aria-label='State' options={STATES} disabled />);
    await userEvent.click(field(), { pointerEventsCheck: 0 });

    expect(field()).toBeDisabled();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});

describe('Combobox, multiple', () => {
  it('toggles options, stays open and shows chips', async () => {
    const onValueChange = vi.fn();
    render(
      <Combobox
        type='multiple'
        aria-label='State'
        options={STATES}
        onValueChange={onValueChange}
      />,
    );
    await userEvent.type(field(), 'kar{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith(['KA']);
    expect(field()).toHaveValue('');
    expect(rows()).toHaveLength(5);

    await userEvent.click(screen.getByRole('option', { name: 'Kerala' }));
    expect(onValueChange).toHaveBeenLastCalledWith(['KA', 'KL']);
    expect(screen.getByRole('status')).toHaveTextContent('Karnataka, Kerala selected');

    await userEvent.click(screen.getByRole('option', { name: 'Karnataka' }));
    expect(onValueChange).toHaveBeenLastCalledWith(['KL']);
  });

  it('removes with the chip button and with Backspace, and returns focus', async () => {
    const onValueChange = vi.fn();
    render(
      <Combobox
        type='multiple'
        aria-label='State'
        options={STATES}
        defaultValue={['KA', 'KL', 'TN']}
        onValueChange={onValueChange}
      />,
    );
    await userEvent.click(field());
    await userEvent.keyboard('{Backspace}');
    expect(onValueChange).toHaveBeenLastCalledWith(['KA', 'KL']);

    await userEvent.click(screen.getByRole('button', { name: 'Remove Karnataka' }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Remove Kerala' })).toHaveFocus(),
    );
    await userEvent.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith([]);
    expect(field()).toHaveFocus();
  });
});

describe('Combobox in a form', () => {
  it('submits the values, not the typed text', () => {
    render(
      <form data-testid='form'>
        <Combobox aria-label='A' name='state' options={STATES} defaultValue='KL' />
        <Combobox
          type='multiple'
          aria-label='B'
          name='more'
          options={STATES}
          defaultValue={['KA', 'TN']}
        />
      </form>,
    );
    const data = new FormData(screen.getByTestId<HTMLFormElement>('form'));

    expect(data.getAll('state')).toEqual(['KL']);
    expect(data.getAll('more')).toEqual(['KA', 'TN']);
  });

  it('blocks submission while required and empty, and Enter in the list does not submit', async () => {
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Combobox aria-label='State' name='state' options={STATES} required />
        <button type='submit'>Send</button>
      </form>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSubmit).not.toHaveBeenCalled();

    await userEvent.type(field(), 'ker{Enter}');
    expect(onSubmit).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSubmit).toHaveBeenCalledOnce();
  });
});

describe('Combobox, options loaded by the app', () => {
  function Remote() {
    const [text, setText] = useState('');
    const options = text ? [{ value: text, label: `Result for ${text}` }] : [];
    return (
      <Combobox aria-label='Office' options={options} filter='none' onInputValueChange={setText} />
    );
  }

  it('shows options that arrive for the typed text and keeps the choice', async () => {
    render(<Remote />);
    await userEvent.type(field(), 'ab');
    await userEvent.click(within(screen.getByRole('listbox')).getByText('Result for ab'));

    expect(field()).toHaveValue('Result for ab');
  });
});

describe('Combobox accessibility', () => {
  it('describes the input and marks errors', () => {
    render(<Combobox aria-label='State' options={STATES} status='error' helpText='Choose one.' />);

    expect(field()).toBeInvalid();
    expect(field()).toHaveAccessibleDescription('Choose one.');
  });

  it('has no violations, closed or open', async () => {
    const { container } = render(
      <>
        <Combobox aria-label='State' options={STATES} name='state' helpText='Help' required />
        <Combobox type='multiple' aria-label='More' options={STATES} defaultValue={['KA']} />
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();

    await userEvent.click(screen.getByRole('combobox', { name: 'State' }));
    expect(await axe(screen.getByRole('listbox'))).toHaveNoViolations();
    expect(await axe(container)).toHaveNoViolations();
  });
});
