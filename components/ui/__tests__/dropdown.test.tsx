import * as PopoverPrimitive from '@radix-ui/react-popover';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  Dropdown,
  DropdownCheckboxItem,
  DropdownContent,
  DropdownItem,
  DropdownOption,
  DropdownOptions,
  DropdownPanel,
  DropdownTrigger,
} from '@/components/ui/dropdown';
import { Label } from '@/components/ui/label';

import type { IDropdownOptionData } from '@/components/ui/dropdown';

/** Radix Popper measures with ResizeObserver, which jsdom lacks. */
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeAll(() => {
  globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;
});

const OPTIONS: IDropdownOptionData[] = [
  { value: 'delhi', label: 'Delhi' },
  { value: 'kerala', label: 'Kerala' },
  { value: 'punjab', label: 'Punjab' },
  { value: 'goa', label: 'Goa', disabled: true },
];

/** Controlled single select that mirrors its value into the page. */
function ControlledSingle({ onChange }: { onChange: (value: string) => void }) {
  const [value, setValue] = useState('kerala');
  const handleChange = (next: string) => {
    setValue(next);
    onChange(next);
  };

  return (
    <Dropdown
      trigger='select'
      aria-label='State'
      options={OPTIONS}
      value={value}
      onValueChange={handleChange}
    />
  );
}

/** Controlled multiple select. */
function ControlledMultiple({ onChange }: { onChange: (value: string[]) => void }) {
  const [value, setValue] = useState(['delhi']);
  const handleChange = (next: string[]) => {
    setValue(next);
    onChange(next);
  };

  return (
    <Dropdown
      trigger='select'
      type='multiple'
      aria-label='States'
      options={OPTIONS}
      value={value}
      onValueChange={handleChange}
    />
  );
}

/** An action menu with a text-button trigger. */
function ButtonMenu({ onSelect }: { onSelect?: () => void }) {
  return (
    <Dropdown>
      <DropdownTrigger>Actions</DropdownTrigger>
      <DropdownContent>
        <DropdownItem onSelect={onSelect}>Edit</DropdownItem>
        <DropdownItem>Duplicate</DropdownItem>
        <DropdownItem disabled>Archive</DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}

/** The bordered control box around a combobox. */
const getControl = (combobox: HTMLElement) =>
  combobox.closest<HTMLElement>('[data-slot="dropdown-control"]');

/** Waits for the Popover to move focus to an option, as it does on open. */
const waitForOption = (name: string) =>
  waitFor(() => expect(screen.getByRole('option', { name })).toHaveFocus());

describe('Dropdown select (single)', () => {
  it('renders a combobox with the placeholder and opens a listbox on click', async () => {
    const user = userEvent.setup();
    render(<Dropdown trigger='select' aria-label='State' options={OPTIONS} />);

    const combobox = screen.getByRole('combobox', { name: 'State' });
    expect(combobox).toHaveTextContent('Please select..');
    expect(combobox).toHaveAttribute('aria-expanded', 'false');
    expect(combobox).toHaveAttribute('aria-haspopup', 'listbox');

    await user.click(combobox);
    const listbox = screen.getByRole('listbox', { name: 'State' });
    expect(combobox).toHaveAttribute('aria-expanded', 'true');
    expect(combobox).toHaveAttribute('aria-controls', listbox.id);
    expect(screen.getAllByRole('option')).toHaveLength(4);
    expect(screen.getByRole('option', { name: 'Goa' })).toHaveAttribute('aria-disabled', 'true');
  });

  it('selects an option, closes and shows the label (uncontrolled)', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Dropdown
        trigger='select'
        aria-label='State'
        options={OPTIONS}
        onValueChange={onValueChange}
      />,
    );

    const combobox = screen.getByRole('combobox');
    await user.click(combobox);
    await user.click(screen.getByRole('option', { name: 'Punjab' }));

    expect(onValueChange).toHaveBeenCalledWith('punjab');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(combobox).toHaveTextContent('Punjab');

    await user.click(combobox);
    expect(screen.getByRole('option', { name: 'Punjab' })).toHaveAttribute('aria-selected', 'true');
  });

  it('uses defaultValue', () => {
    render(<Dropdown trigger='select' aria-label='State' options={OPTIONS} defaultValue='delhi' />);
    expect(screen.getByRole('combobox')).toHaveTextContent('Delhi');
  });

  it('follows a controlled value', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ControlledSingle onChange={onChange} />);

    const combobox = screen.getByRole('combobox');
    expect(combobox).toHaveTextContent('Kerala');

    await user.click(combobox);
    await user.click(screen.getByRole('option', { name: 'Delhi' }));
    expect(onChange).toHaveBeenCalledWith('delhi');
    expect(combobox).toHaveTextContent('Delhi');
  });

  it('ignores clicks on a controlled value without a handler', async () => {
    const user = userEvent.setup();
    render(<Dropdown trigger='select' aria-label='State' options={OPTIONS} value='kerala' />);

    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByRole('option', { name: 'Delhi' }));
    expect(screen.getByRole('combobox')).toHaveTextContent('Kerala');
  });
});

describe('Dropdown select keyboard', () => {
  it('opens with ArrowDown and focuses the selected option', async () => {
    const user = userEvent.setup();
    render(
      <Dropdown trigger='select' aria-label='State' options={OPTIONS} defaultValue='kerala' />,
    );

    await user.tab();
    expect(screen.getByRole('combobox')).toHaveFocus();
    await user.keyboard('{ArrowDown}');

    await waitFor(() => expect(screen.getByRole('option', { name: 'Kerala' })).toHaveFocus());
  });

  it('focuses the first option when nothing is selected', async () => {
    const user = userEvent.setup();
    render(<Dropdown trigger='select' aria-label='State' options={OPTIONS} />);

    await user.tab();
    await user.keyboard('{Enter}');
    await waitFor(() => expect(screen.getByRole('option', { name: 'Delhi' })).toHaveFocus());
  });

  it('moves with arrows, Home and End, skips disabled options and selects with Enter', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Dropdown
        trigger='select'
        aria-label='State'
        options={OPTIONS}
        onValueChange={onValueChange}
      />,
    );

    await user.tab();
    await user.keyboard('{ArrowDown}');
    await waitFor(() => expect(screen.getByRole('option', { name: 'Delhi' })).toHaveFocus());

    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('option', { name: 'Kerala' })).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getByRole('option', { name: 'Punjab' })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('option', { name: 'Punjab' })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('option', { name: 'Delhi' })).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('option', { name: 'Delhi' })).toHaveFocus();

    await user.keyboard('{ArrowDown}{Enter}');
    expect(onValueChange).toHaveBeenCalledWith('kerala');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('combobox')).toHaveFocus());
  });

  it('selects with Space', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Dropdown
        trigger='select'
        aria-label='State'
        options={OPTIONS}
        onValueChange={onValueChange}
      />,
    );

    await user.tab();
    await user.keyboard('{ArrowDown}');
    await waitFor(() => expect(screen.getByRole('option', { name: 'Delhi' })).toHaveFocus());
    await user.keyboard(' ');
    expect(onValueChange).toHaveBeenCalledWith('delhi');
  });

  it('closes with Escape and returns focus to the combobox', async () => {
    const user = userEvent.setup();
    render(<Dropdown trigger='select' aria-label='State' options={OPTIONS} />);

    await user.tab();
    await user.keyboard('{ArrowDown}');
    await waitFor(() => expect(screen.getByRole('option', { name: 'Delhi' })).toHaveFocus());

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => expect(screen.getByRole('combobox')).toHaveFocus());
  });

  it('supports a controlled open state', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Dropdown
        trigger='select'
        aria-label='State'
        options={OPTIONS}
        open
        onOpenChange={onOpenChange}
      />,
    );

    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });
});

describe('Dropdown select (multiple)', () => {
  it('keeps the menu open and shows chips for each choice (uncontrolled)', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Dropdown
        trigger='select'
        type='multiple'
        aria-label='States'
        options={OPTIONS}
        onValueChange={onValueChange}
      />,
    );

    await user.click(screen.getByRole('combobox'));
    const listbox = screen.getByRole('listbox');
    expect(listbox).toHaveAttribute('aria-multiselectable', 'true');

    await user.click(screen.getByRole('option', { name: 'Delhi' }));
    await user.click(screen.getByRole('option', { name: 'Punjab' }));

    expect(onValueChange).toHaveBeenLastCalledWith(['delhi', 'punjab']);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Delhi' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('button', { name: 'Remove Delhi' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove Punjab' })).toBeInTheDocument();

    await user.click(screen.getByRole('option', { name: 'Delhi' }));
    expect(onValueChange).toHaveBeenLastCalledWith(['punjab']);
    expect(screen.queryByRole('button', { name: 'Remove Delhi' })).not.toBeInTheDocument();
  });

  it('toggles options with the keyboard and stays open', async () => {
    const user = userEvent.setup();
    render(
      <Dropdown
        trigger='select'
        type='multiple'
        aria-label='States'
        options={OPTIONS}
        defaultValue={['kerala']}
      />,
    );

    // With chips, the combobox is the caret button after the chip remove buttons.
    screen.getByRole('combobox').focus();
    await user.keyboard('{ArrowDown}');
    await waitFor(() => expect(screen.getByRole('option', { name: 'Kerala' })).toHaveFocus());

    await user.keyboard('{ArrowUp}{Enter}');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Delhi' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('option', { name: 'Kerala' })).toHaveAttribute('aria-selected', 'true');
  });

  it('removes a choice with its chip remove button', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Dropdown
        trigger='select'
        type='multiple'
        aria-label='States'
        options={OPTIONS}
        defaultValue={['delhi', 'kerala']}
        onValueChange={onValueChange}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Remove Delhi' }));
    expect(onValueChange).toHaveBeenCalledWith(['kerala']);
    expect(screen.queryByRole('button', { name: 'Remove Delhi' })).not.toBeInTheDocument();

    screen.getByRole('button', { name: 'Remove Kerala' }).focus();
    await user.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith([]);
    expect(screen.getByRole('combobox')).toHaveTextContent('Please select..');
  });

  it('follows a controlled value', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ControlledMultiple onChange={onChange} />);

    expect(screen.getByRole('button', { name: 'Remove Delhi' })).toBeInTheDocument();
    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByRole('option', { name: 'Kerala' }));
    expect(onChange).toHaveBeenCalledWith(['delhi', 'kerala']);
    expect(screen.getByRole('button', { name: 'Remove Kerala' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove Delhi' }));
    expect(onChange).toHaveBeenLastCalledWith(['kerala']);
  });
});

describe('Dropdown select states', () => {
  it.each(['default', 'error', 'success', 'warning'] as const)(
    'shows %s help text linked to the combobox',
    status => {
      render(
        <Dropdown
          trigger='select'
          aria-label='State'
          status={status}
          options={OPTIONS}
          helpText='Helper text'
        />,
      );

      const combobox = screen.getByRole('combobox');
      expect(combobox).toHaveAccessibleDescription('Helper text');
      if (status === 'error') expect(combobox).toHaveAttribute('aria-invalid', 'true');
      else expect(combobox).not.toHaveAttribute('aria-invalid');
    },
  );

  it('hides the help text while the menu is open', async () => {
    const user = userEvent.setup();
    render(
      <Dropdown trigger='select' aria-label='State' options={OPTIONS} helpText='Helper text' />,
    );

    const root = screen.getByRole('combobox').closest('[data-slot="dropdown"]');
    expect(root).not.toHaveAttribute('data-open');
    await user.click(screen.getByRole('combobox'));
    expect(root).toHaveAttribute('data-open');
  });

  it('does not open or remove chips when disabled', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Dropdown
        trigger='select'
        type='multiple'
        aria-label='States'
        disabled
        options={OPTIONS}
        defaultValue={['delhi']}
        onValueChange={onValueChange}
      />,
    );

    const combobox = screen.getByRole('combobox');
    expect(combobox).toBeDisabled();
    expect(getControl(combobox)).toHaveAttribute('data-disabled');
    expect(screen.getByRole('button', { name: 'Remove Delhi' })).toBeDisabled();

    await user.click(combobox);
    await user.click(screen.getByRole('button', { name: 'Remove Delhi' }));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(onValueChange).not.toHaveBeenCalled();
  });
});

describe('Dropdown action menus', () => {
  it('renders a text button trigger that opens a menu', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<ButtonMenu onSelect={onSelect} />);

    const trigger = screen.getByRole('button', { name: 'Actions' });
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu');

    await user.click(trigger);
    expect(screen.getByRole('menu')).toBeInTheDocument();
    await user.click(screen.getByRole('menuitem', { name: 'Edit' }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('keeps the Radix keyboard behaviour', async () => {
    const user = userEvent.setup();
    render(<ButtonMenu />);

    await user.tab();
    await user.keyboard('{Enter}');
    await waitFor(() => expect(screen.getByRole('menuitem', { name: 'Edit' })).toHaveFocus());
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Duplicate' })).toHaveFocus();
    // The disabled Archive item is skipped and the menu does not loop.
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Duplicate' })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('menuitem', { name: 'Edit' })).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Actions' })).toHaveFocus());
  });

  it('renders an icon-only overflow trigger labelled "More options"', async () => {
    const user = userEvent.setup();
    render(
      <Dropdown trigger='overflow'>
        <DropdownTrigger />
        <DropdownContent>
          <DropdownItem>Share</DropdownItem>
        </DropdownContent>
      </Dropdown>,
    );

    const trigger = screen.getByRole('button', { name: 'More options' });
    await user.click(trigger);
    expect(screen.getByRole('menuitem', { name: 'Share' })).toBeInTheDocument();
  });

  it('takes a custom overflow label and an asChild trigger', () => {
    render(
      <>
        <Dropdown trigger='overflow'>
          <DropdownTrigger aria-label='Row actions' />
        </Dropdown>
        <Dropdown>
          <DropdownTrigger asChild>
            <a href='#lang'>Language</a>
          </DropdownTrigger>
        </Dropdown>
      </>,
    );

    expect(screen.getByRole('button', { name: 'Row actions' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Language' })).toHaveAttribute('aria-haspopup', 'menu');
  });

  it('toggles checkbox items', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <Dropdown>
        <DropdownTrigger>View</DropdownTrigger>
        <DropdownContent>
          <DropdownCheckboxItem checked={false} onCheckedChange={onCheckedChange}>
            Status bar
          </DropdownCheckboxItem>
        </DropdownContent>
      </Dropdown>,
    );

    await user.click(screen.getByRole('button', { name: 'View' }));
    await user.click(screen.getByRole('menuitemcheckbox', { name: 'Status bar' }));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });
});

describe('Dropdown select focus', () => {
  it('moves focus to the next chip, then to the combobox when the last chip goes', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Dropdown
          trigger='select'
          type='multiple'
          aria-label='States'
          options={OPTIONS}
          defaultValue={['delhi', 'kerala']}
        />
        <button type='button'>After</button>
      </>,
    );

    screen.getByRole('button', { name: 'Remove Delhi' }).focus();
    await user.keyboard('{Enter}');
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Remove Kerala' })).toHaveFocus(),
    );

    await user.keyboard('{Enter}');
    expect(screen.queryByRole('button', { name: /^Remove/ })).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('combobox', { name: 'States' })).toHaveFocus());
  });

  it('keeps focus on the chip when a controlled parent keeps the value', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Dropdown
        trigger='select'
        type='multiple'
        aria-label='States'
        options={OPTIONS}
        value={['delhi']}
        onValueChange={onValueChange}
      />,
    );

    const remove = screen.getByRole('button', { name: 'Remove Delhi' });
    remove.focus();
    await user.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenCalledWith([]);
    expect(remove).toHaveFocus();
  });

  it('closes on Tab from the listbox and returns focus to the combobox', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Dropdown trigger='select' aria-label='State' options={OPTIONS} />
        <button type='button'>After</button>
      </>,
    );

    await user.tab();
    await user.keyboard('{ArrowDown}');
    await waitForOption('Delhi');

    await user.tab();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('combobox')).toHaveFocus());

    await user.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
  });

  it('closes on Shift+Tab from a multiple listbox and returns focus to the combobox', async () => {
    const user = userEvent.setup();
    render(
      <Dropdown
        trigger='select'
        type='multiple'
        aria-label='States'
        options={OPTIONS}
        defaultValue={['kerala']}
      />,
    );

    screen.getByRole('combobox').focus();
    await user.keyboard('{ArrowDown}');
    await waitForOption('Kerala');

    await user.tab({ shift: true });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('combobox')).toHaveFocus());
  });
});

describe('Dropdown select typeahead', () => {
  it('moves to the option starting with the typed letters and skips disabled ones', async () => {
    const user = userEvent.setup();
    const options = [...OPTIONS, { value: 'kashmir', label: 'Kashmir' }];
    render(<Dropdown trigger='select' aria-label='State' options={options} />);

    await user.tab();
    await user.keyboard('{ArrowDown}');
    await waitForOption('Delhi');

    await user.keyboard('p');
    expect(screen.getByRole('option', { name: 'Punjab' })).toHaveFocus();
    // Goa is disabled, so "g" finds nothing and focus stays.
    await user.keyboard('g');
    expect(screen.getByRole('option', { name: 'Punjab' })).toHaveFocus();
  });

  it('cycles on a repeated letter and matches a longer prefix', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      const options = [...OPTIONS, { value: 'kashmir', label: 'Kashmir' }];
      render(<Dropdown trigger='select' aria-label='State' options={options} />);

      await user.tab();
      await user.keyboard('{ArrowDown}');
      await waitForOption('Delhi');

      await user.keyboard('kk');
      expect(screen.getByRole('option', { name: 'Kashmir' })).toHaveFocus();

      vi.advanceTimersByTime(600);
      await user.keyboard('ke');
      expect(screen.getByRole('option', { name: 'Kerala' })).toHaveFocus();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('Dropdown select labelling and forms', () => {
  it('takes its name from a visible <Label htmlFor>, for the combobox and the listbox', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Label htmlFor='state'>State</Label>
        <Dropdown trigger='select' id='state' options={OPTIONS} defaultValue='kerala' />
      </>,
    );

    const combobox = screen.getByRole('combobox', { name: 'State' });
    expect(combobox).toHaveTextContent('Kerala');
    await user.click(combobox);
    expect(screen.getByRole('listbox', { name: 'State' })).toBeInTheDocument();
  });

  it('keeps the label and conveys the selection when chips are shown', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Label htmlFor='states'>States</Label>
        <Dropdown
          trigger='select'
          type='multiple'
          id='states'
          options={OPTIONS}
          defaultValue={['delhi', 'kerala']}
        />
      </>,
    );

    const combobox = screen.getByRole('combobox', { name: 'States' });
    expect(combobox).toHaveTextContent('Delhi, Kerala');
    const status = screen.getByRole('status');

    await user.click(combobox);
    await user.click(screen.getByRole('option', { name: 'Punjab' }));
    expect(status).toHaveTextContent('Delhi, Kerala, Punjab selected');
  });

  it('submits the selection with a form', async () => {
    const user = userEvent.setup();
    render(
      <form aria-label='Address'>
        <Dropdown trigger='select' aria-label='State' name='state' options={OPTIONS} />
        <Dropdown
          trigger='select'
          type='multiple'
          aria-label='Visited'
          name='visited'
          options={OPTIONS}
          defaultValue={['delhi', 'punjab']}
        />
      </form>,
    );

    const form = screen.getByRole('form', { name: 'Address' }) as HTMLFormElement;
    expect(new FormData(form).get('state')).toBe('');
    expect(new FormData(form).getAll('visited')).toEqual(['delhi', 'punjab']);

    await user.click(screen.getByRole('combobox', { name: 'State' }));
    await user.click(screen.getByRole('option', { name: 'Kerala' }));
    expect(new FormData(form).get('state')).toBe('kerala');
  });

  it('blocks submit while a required select is empty', async () => {
    const user = userEvent.setup();
    render(
      <form aria-label='Address'>
        <Dropdown trigger='select' aria-label='State' required options={OPTIONS} />
      </form>,
    );

    const form = screen.getByRole('form', { name: 'Address' }) as HTMLFormElement;
    const combobox = screen.getByRole('combobox', { name: 'State' });
    expect(combobox).toHaveAttribute('aria-required', 'true');
    expect(form.checkValidity()).toBe(false);

    await user.click(combobox);
    await user.click(screen.getByRole('option', { name: 'Delhi' }));
    expect(form.checkValidity()).toBe(true);
  });
});

describe('Dropdown checkbox items', () => {
  it('announces an indeterminate item as mixed, not checked', async () => {
    const user = userEvent.setup();
    render(
      <Dropdown>
        <DropdownTrigger>Columns</DropdownTrigger>
        <DropdownContent>
          <DropdownCheckboxItem checked='indeterminate'>All columns</DropdownCheckboxItem>
          <DropdownCheckboxItem checked>Name</DropdownCheckboxItem>
        </DropdownContent>
      </Dropdown>,
    );

    await user.click(screen.getByRole('button', { name: 'Columns' }));
    const mixed = screen.getByRole('menuitemcheckbox', { name: 'All columns' });
    const checked = screen.getByRole('menuitemcheckbox', { name: 'Name' });
    expect(mixed).toHaveAttribute('aria-checked', 'mixed');
    expect(mixed).not.toHaveAttribute('data-active');
    expect(checked).toHaveAttribute('aria-checked', 'true');
    expect(checked).toHaveAttribute('data-active');
  });
});

describe('Dropdown shared internals', () => {
  it('compose a listbox panel for other components, without the select typeahead', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onKeyDown = vi.fn();
    render(
      <PopoverPrimitive.Root open>
        <PopoverPrimitive.Anchor>Field</PopoverPrimitive.Anchor>
        <DropdownPanel>
          <DropdownOptions
            aria-label='Results'
            value=''
            onValueChange={onValueChange}
            onKeyDown={onKeyDown}
          >
            <DropdownOption value='delhi'>Delhi</DropdownOption>
            <DropdownOption value='kerala'>Kerala</DropdownOption>
          </DropdownOptions>
        </DropdownPanel>
      </PopoverPrimitive.Root>,
    );

    const delhi = screen.getByRole('option', { name: 'Delhi' });
    delhi.focus();
    await user.keyboard('k');
    expect(onKeyDown).toHaveBeenCalled();
    expect(delhi).toHaveFocus();

    await user.click(screen.getByRole('option', { name: 'Kerala' }));
    expect(onValueChange).toHaveBeenCalledWith('kerala');
  });
});

describe('Dropdown accessibility', () => {
  it('has no axe violations for the select, open, single and multiple', async () => {
    const user = userEvent.setup();
    const { baseElement } = render(
      <main>
        <Dropdown
          trigger='select'
          aria-label='State'
          options={OPTIONS}
          helpText='Pick one'
          status='error'
        />
        <Dropdown
          trigger='select'
          type='multiple'
          aria-label='States'
          name='states'
          required
          options={OPTIONS}
          defaultValue={['delhi']}
        />
        <Label htmlFor='district'>District</Label>
        <Dropdown trigger='select' id='district' name='district' options={OPTIONS} />
      </main>,
    );

    expect(await axe(baseElement)).toHaveNoViolations();

    await user.click(screen.getByRole('combobox', { name: 'State' }));
    // The menu portals to <body>, outside any landmark: `region` is a page-level rule.
    expect(await axe(baseElement, { rules: { region: { enabled: false } } })).toHaveNoViolations();
  });

  it('has no axe violations for an open action menu', async () => {
    const user = userEvent.setup();
    const { baseElement } = render(<ButtonMenu />);

    await user.click(screen.getByRole('button', { name: 'Actions' }));
    expect(await axe(baseElement, { rules: { region: { enabled: false } } })).toHaveNoViolations();
  });
});
