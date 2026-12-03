import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Star } from 'lucide-react';
import { useCallback, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { Chip } from '@/components/ui/chip';

import type { MouseEvent } from 'react';

/** No-op remove handler. */
const noop = () => {};
/** Cancels the chip's own toggle. */
const preventDefault = (e: MouseEvent) => e.preventDefault();

/** One choice chip bound to the shared value. */
function ChoiceOption({
  label,
  value,
  onPick,
}: {
  label: string;
  value: string;
  onPick: (label: string) => void;
}) {
  const handleChange = useCallback(() => onPick(label), [label, onPick]);

  return (
    <Chip type='choice' selected={value === label} onSelectedChange={handleChange}>
      {label}
    </Chip>
  );
}

/** A single-select set of choice chips. */
function ChoiceSet() {
  const [value, setValue] = useState('Daily');

  return (
    <div>
      {['Daily', 'Weekly'].map(label => (
        <ChoiceOption key={label} label={label} value={value} onPick={setValue} />
      ))}
    </div>
  );
}

describe('Chip', () => {
  it('renders a medium filter chip as an unpressed toggle button by default', () => {
    render(<Chip>Label</Chip>);

    const chip = screen.getByRole('button', { name: 'Label' });

    expect(chip).toHaveAttribute('type', 'button');
    expect(chip).toHaveAttribute('aria-pressed', 'false');
    expect(chip).toHaveAttribute('data-type', 'filter');
    expect(chip).toHaveClass('min-h-8', 'px-2', 'gap-1', 'rounded-[0.25rem]', 'border');
    expect(chip).toHaveClass('border-neutral-300', 'bg-neutral-50', 'text-neutral');
  });

  it.each([
    ['s', 'min-h-7'],
    ['m', 'min-h-8'],
  ] as const)('applies the %s size to filter and choice chips', (size, height) => {
    render(
      <>
        <Chip size={size}>Filter</Chip>
        <Chip type='choice' size={size}>
          Choice
        </Chip>
      </>,
    );

    expect(screen.getByRole('button', { name: 'Filter' })).toHaveClass(height);
    expect(screen.getByRole('button', { name: 'Choice' })).toHaveClass(height);
  });

  it('gives input chips the xs size: 20px high, 4px padding, 12px text, 16px remove icon', () => {
    render(
      <Chip type='input' size='xs' onRemove={noop}>
        Token
      </Chip>,
    );

    const chip = screen.getByText('Token').parentElement!;
    expect(chip).toHaveClass('min-h-5', 'px-1', 'text-xs', 'gap-1');
    expect(screen.getByRole('button', { name: 'Remove' }).querySelector('svg')).toHaveClass(
      'size-4',
    );
  });

  it('uses a 20px remove icon on s and m input chips', () => {
    render(
      <Chip type='input' onRemove={noop}>
        Token
      </Chip>,
    );

    expect(screen.getByRole('button', { name: 'Remove' }).querySelector('svg')).toHaveClass(
      'size-5',
    );
  });

  it('styles selected filter chips with the primary-100 fill and primary-300 border', () => {
    render(<Chip defaultSelected>Active</Chip>);

    const chip = screen.getByRole('button', { name: 'Active' });
    expect(chip).toHaveAttribute('data-selected');
    expect(chip).toHaveClass(
      'data-[selected]:bg-primary-100',
      'data-[selected]:border-primary-300',
      'data-[selected]:text-primary',
      'data-[selected]:hover:bg-primary-100',
      'dark:data-[selected]:hover:bg-primary-100',
    );
  });

  it('gives choice chips the UX4G l1 shadow on hover and a solid primary fill when selected', () => {
    render(
      <Chip type='choice' defaultSelected>
        One
      </Chip>,
    );

    const chip = screen.getByRole('button', { name: 'One' });
    expect(chip).toHaveClass(
      'hover:shadow-[0_1px_2px_0_var(--chip-l1),0_1px_2px_0_var(--chip-l1)]',
      'data-[selected]:bg-primary',
      'data-[selected]:text-primary-foreground',
    );
  });

  it('does not render a check icon on selected chips', () => {
    render(<Chip defaultSelected>Active</Chip>);

    expect(screen.getByRole('button', { name: 'Active' }).querySelector('svg')).toBeNull();
  });

  it('renders a leading icon hidden from assistive tech', () => {
    render(<Chip icon={<Star data-testid='icon' />}>Starred</Chip>);

    const icon = screen.getByTestId('icon');
    expect(icon.parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('button', { name: 'Starred' })).toBeInTheDocument();
  });

  it('toggles an uncontrolled filter chip with click, Space and Enter', async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn();
    render(<Chip onSelectedChange={onSelectedChange}>Toggle</Chip>);

    const chip = screen.getByRole('button', { name: 'Toggle' });

    await user.click(chip);
    expect(chip).toHaveAttribute('aria-pressed', 'true');

    await user.keyboard(' ');
    expect(chip).toHaveAttribute('aria-pressed', 'false');

    await user.keyboard('{Enter}');
    expect(chip).toHaveAttribute('aria-pressed', 'true');

    expect(onSelectedChange.mock.calls).toEqual([[true], [false], [true]]);
  });

  it('is reachable with Tab and keeps the focus ring token', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Chip>First</Chip>
        <Chip type='choice'>Second</Chip>
      </>,
    );

    await user.tab();
    expect(screen.getByRole('button', { name: 'First' })).toHaveFocus();
    await user.tab();
    const second = screen.getByRole('button', { name: 'Second' });
    expect(second).toHaveFocus();
    expect(second).toHaveClass('focus-visible:shadow-focus-ring');
  });

  it('follows the controlled selected prop', async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn();
    const { rerender } = render(
      <Chip selected={false} onSelectedChange={onSelectedChange}>
        Controlled
      </Chip>,
    );

    const chip = screen.getByRole('button', { name: 'Controlled' });
    await user.click(chip);
    expect(onSelectedChange).toHaveBeenCalledWith(true);
    expect(chip).toHaveAttribute('aria-pressed', 'false');

    rerender(
      <Chip selected onSelectedChange={onSelectedChange}>
        Controlled
      </Chip>,
    );
    expect(chip).toHaveAttribute('aria-pressed', 'true');
  });

  it('works as a single-select choice set when the parent owns the value', async () => {
    const user = userEvent.setup();
    render(<ChoiceSet />);

    await user.click(screen.getByRole('button', { name: 'Weekly' }));

    expect(screen.getByRole('button', { name: 'Weekly' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Daily' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('skips the toggle when onClick prevents default', async () => {
    const user = userEvent.setup();
    render(<Chip onClick={preventDefault}>Guarded</Chip>);

    const chip = screen.getByRole('button', { name: 'Guarded' });
    await user.click(chip);

    expect(chip).toHaveAttribute('aria-pressed', 'false');
  });

  it('does not toggle or take focus when disabled', async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn();
    render(
      <Chip disabled onSelectedChange={onSelectedChange}>
        Off
      </Chip>,
    );

    const chip = screen.getByRole('button', { name: 'Off' });
    expect(chip).toBeDisabled();
    expect(chip).toHaveClass('bg-neutral-200', 'border-neutral-200', 'text-neutral-900/25');

    await user.click(chip);
    await user.tab();

    expect(onSelectedChange).not.toHaveBeenCalled();
    expect(chip).not.toHaveFocus();
  });

  it('renders an input chip without aria-pressed and without a remove button by default', () => {
    render(<Chip type='input'>Plain</Chip>);

    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('Plain').parentElement).toHaveAttribute('data-type', 'input');
  });

  it('removes an input chip from a named remove button with click, Enter and Space', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(
      <Chip type='input' onRemove={onRemove} removeLabel='Remove Delhi'>
        Delhi
      </Chip>,
    );

    const remove = screen.getByRole('button', { name: 'Remove Delhi' });
    await user.tab();
    expect(remove).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    await user.click(remove);

    expect(onRemove).toHaveBeenCalledTimes(3);
  });

  it('does not remove on Backspace or Delete (UX4G has no such shortcut)', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(
      <Chip type='input' onRemove={onRemove}>
        Delhi
      </Chip>,
    );

    await user.tab();
    await user.keyboard('{Backspace}{Delete}');

    expect(onRemove).not.toHaveBeenCalled();
  });

  it('disables the remove button of a disabled input chip', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(
      <Chip type='input' disabled onRemove={onRemove}>
        Locked
      </Chip>,
    );

    const remove = screen.getByRole('button', { name: 'Remove' });
    expect(remove).toBeDisabled();
    await user.click(remove);
    expect(onRemove).not.toHaveBeenCalled();
  });

  it('has no axe violations across types and states', async () => {
    const { container } = render(
      <div>
        <Chip>Filter</Chip>
        <Chip defaultSelected>Selected filter</Chip>
        <Chip type='choice' defaultSelected icon={<Star />}>
          Choice
        </Chip>
        <Chip disabled>Disabled</Chip>
        <Chip type='input' size='xs' onRemove={noop} removeLabel='Remove token'>
          Token
        </Chip>
      </div>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
