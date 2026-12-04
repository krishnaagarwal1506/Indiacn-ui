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
  DropdownTrigger,
} from '@/components/ui/dropdown';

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
  it.each([
    ['default', 'text-neutral-500'],
    ['error', 'text-error-800'],
    ['success', 'text-success-800'],
    ['warning', 'text-warning-800'],
  ] as const)('shows %s help text linked to the combobox', (status, colour) => {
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
    const help = screen.getByText('Helper text');
    expect(combobox).toHaveAccessibleDescription('Helper text');
    expect(help).toHaveClass(colour);
    if (status === 'error') expect(combobox).toHaveAttribute('aria-invalid', 'true');
    else expect(combobox).not.toHaveAttribute('aria-invalid');
  });

  it.each(['s', 'm', 'l'] as const)('applies size %s to the control', size => {
    render(<Dropdown trigger='select' aria-label='State' size={size} options={OPTIONS} />);
    const control = getControl(screen.getByRole('combobox'));
    expect(control).toHaveClass({ s: 'min-h-8', m: 'min-h-10', l: 'min-h-12' }[size]);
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
    expect(screen.getByRole('menu')).toHaveClass('w-[200px]');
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
    expect(screen.getByRole('menu')).toHaveClass('w-[250px]');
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
          options={OPTIONS}
          defaultValue={['delhi']}
        />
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
