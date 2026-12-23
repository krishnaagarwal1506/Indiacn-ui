import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Star } from 'lucide-react';
import { createRef, useCallback, useRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { Chip, ChipGroup } from '@/components/ui/chip';

import type { MouseEvent } from 'react';

/** No-op remove handler. */
const noop = () => {};
/** Cancels the chip's own toggle. */
const preventDefault = (e: MouseEvent) => e.preventDefault();

/** One removable chip of the list below. */
function RemovableCity({ city, onRemove }: { city: string; onRemove: (city: string) => void }) {
  const handleRemove = useCallback(() => onRemove(city), [city, onRemove]);

  return (
    <Chip type='input' removeLabel={`Remove ${city}`} onRemove={handleRemove}>
      {city}
    </Chip>
  );
}

/**
 * A row of removable input chips that really unmount when removed. `asList` puts each chip
 * in a list item; `focusInputOnRemove` moves focus to the text input in `onRemove`.
 */
function RemovableList({
  initial,
  asList = false,
  focusInputOnRemove = false,
}: {
  initial: string[];
  asList?: boolean;
  focusInputOnRemove?: boolean;
}) {
  const [items, setItems] = useState(initial);
  const inputRef = useRef<HTMLInputElement>(null);
  const handleRemove = useCallback(
    (city: string) => {
      setItems(prev => prev.filter(i => i !== city));
      if (focusInputOnRemove) inputRef.current?.focus();
    },
    [focusInputOnRemove],
  );

  return (
    <div>
      {asList ? (
        <ul>
          {items.map(city => (
            <li key={city}>
              <RemovableCity city={city} onRemove={handleRemove} />
            </li>
          ))}
        </ul>
      ) : (
        items.map(city => <RemovableCity key={city} city={city} onRemove={handleRemove} />)
      )}
      {focusInputOnRemove && <input ref={inputRef} aria-label='City' />}
    </div>
  );
}

const SIZES = ['Daily', 'Weekly', 'Monthly'];

describe('Chip', () => {
  it('renders a filter chip as an unpressed toggle button by default', () => {
    render(<Chip>Label</Chip>);

    const chip = screen.getByRole('button', { name: 'Label' });
    expect(chip).toHaveAttribute('type', 'button');
    expect(chip).toHaveAttribute('aria-pressed', 'false');
    expect(chip).not.toHaveAttribute('data-selected');
  });

  it('renders a leading icon hidden from assistive tech', () => {
    render(<Chip icon={<Star data-testid='icon' />}>Starred</Chip>);

    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('button', { name: 'Starred' })).toBeInTheDocument();
  });

  it('does not render a check icon on selected chips', () => {
    render(<Chip defaultSelected>Active</Chip>);

    expect(screen.getByRole('button', { name: 'Active' }).querySelector('svg')).toBeNull();
  });

  it('toggles an uncontrolled filter chip with click, Space and Enter', async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn();
    render(<Chip onSelectedChange={onSelectedChange}>Toggle</Chip>);

    const chip = screen.getByRole('button', { name: 'Toggle' });

    await user.click(chip);
    expect(chip).toHaveAttribute('aria-pressed', 'true');
    expect(chip).toHaveAttribute('data-selected');

    await user.keyboard(' ');
    expect(chip).toHaveAttribute('aria-pressed', 'false');

    await user.keyboard('{Enter}');
    expect(chip).toHaveAttribute('aria-pressed', 'true');

    expect(onSelectedChange.mock.calls).toEqual([[true], [false], [true]]);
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

    await user.click(chip);
    await user.tab();

    expect(onSelectedChange).not.toHaveBeenCalled();
    expect(chip).not.toHaveFocus();
  });

  it.each(['filter', 'choice'] as const)(
    'shows a selected and disabled %s chip as disabled, not selected',
    async type => {
      const user = userEvent.setup();
      const onSelectedChange = vi.fn();
      render(
        <Chip type={type} selected disabled onSelectedChange={onSelectedChange}>
          Locked
        </Chip>,
      );

      const chip = screen.getByRole('button', { name: 'Locked' });
      // Assistive tech still hears that it is pressed...
      expect(chip).toHaveAttribute('aria-pressed', 'true');
      expect(chip).toBeDisabled();
      // ...but the selected styles, which key off data-selected, do not apply.
      expect(chip).not.toHaveAttribute('data-selected');

      await user.click(chip);
      expect(onSelectedChange).not.toHaveBeenCalled();
    },
  );

  it('includes the count in the accessible name', () => {
    render(<Chip count={14}>Pending</Chip>);

    // jsdom trims the space before "(14)"; Chrome reads "Pending (14)".
    expect(screen.getByRole('button', { name: /^Pending ?\(14\)$/ })).toBeInTheDocument();
  });

  describe('input chips', () => {
    it('render without aria-pressed and without a remove button by default', () => {
      render(<Chip type='input'>Plain</Chip>);

      expect(screen.queryByRole('button')).toBeNull();
      expect(screen.getByText('Plain').parentElement).toHaveAttribute('data-type', 'input');
    });

    it('forward onClick and ref to the chip div', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      const ref = createRef<HTMLDivElement>();
      render(
        <Chip type='input' ref={ref} onClick={onClick}>
          Token
        </Chip>,
      );

      await user.click(screen.getByText('Token'));

      expect(onClick).toHaveBeenCalledTimes(1);
      expect(ref.current).toBeInstanceOf(HTMLDivElement);
      expect(ref.current).toHaveAttribute('data-slot', 'chip');
    });

    it('do not call onClick when the remove button is pressed', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      const onRemove = vi.fn();
      render(
        <Chip type='input' onClick={onClick} onRemove={onRemove}>
          Token
        </Chip>,
      );

      await user.click(screen.getByRole('button', { name: 'Remove' }));

      expect(onRemove).toHaveBeenCalledTimes(1);
      expect(onClick).not.toHaveBeenCalled();
    });

    it('remove from a named remove button with click, Enter and Space', async () => {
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

    it('do not remove on Backspace or Delete (UX4G has no such shortcut)', async () => {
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

    it('disable the remove button of a disabled chip', async () => {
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

    it('move focus to the next chip after a remove', async () => {
      const user = userEvent.setup();
      render(<RemovableList initial={['Delhi', 'Mumbai', 'Chennai']} />);

      await user.tab();
      await user.tab();
      expect(screen.getByRole('button', { name: 'Remove Mumbai' })).toHaveFocus();
      await user.keyboard('{Enter}');

      expect(screen.queryByText('Mumbai')).toBeNull();
      await waitFor(() =>
        expect(screen.getByRole('button', { name: 'Remove Chennai' })).toHaveFocus(),
      );
    });

    it('move focus to the previous chip when the last one is removed', async () => {
      const user = userEvent.setup();
      render(<RemovableList initial={['Delhi', 'Mumbai']} />);

      await user.click(screen.getByRole('button', { name: 'Remove Mumbai' }));

      await waitFor(() =>
        expect(screen.getByRole('button', { name: 'Remove Delhi' })).toHaveFocus(),
      );
    });

    it('leave focus alone when onRemove keeps the chip', async () => {
      const user = userEvent.setup();
      const onRemove = vi.fn();
      render(
        <div>
          <Chip type='input' onRemove={onRemove} removeLabel='Remove Delhi'>
            Delhi
          </Chip>
          <Chip type='input' onRemove={onRemove} removeLabel='Remove Pune'>
            Pune
          </Chip>
        </div>,
      );

      await user.tab();
      await user.keyboard('{Enter}');
      // Give the deferred focus check a frame to run.
      await new Promise(resolve => requestAnimationFrame(resolve));

      expect(onRemove).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('button', { name: 'Remove Delhi' })).toHaveFocus();
    });

    it('move focus within a list when each chip sits in a list item', async () => {
      const user = userEvent.setup();
      render(<RemovableList initial={['Delhi', 'Mumbai', 'Chennai']} asList />);

      await user.click(screen.getByRole('button', { name: 'Remove Mumbai' }));

      await waitFor(() =>
        expect(screen.getByRole('button', { name: 'Remove Chennai' })).toHaveFocus(),
      );
    });

    it('leave focus where onRemove put it, e.g. back in the text input', async () => {
      const user = userEvent.setup();
      render(<RemovableList initial={['Delhi', 'Mumbai']} focusInputOnRemove />);

      await user.click(screen.getByRole('button', { name: 'Remove Delhi' }));
      await new Promise(resolve => requestAnimationFrame(resolve));

      expect(screen.queryByText('Delhi')).toBeNull();
      expect(screen.getByRole('textbox', { name: 'City' })).toHaveFocus();
    });

    it('do not take focus when the removed chip did not have it', async () => {
      render(
        <>
          <input aria-label='City' />
          <RemovableList initial={['Delhi', 'Mumbai']} />
        </>,
      );
      const input = screen.getByRole('textbox', { name: 'City' });
      input.focus();

      // A click that does not focus the button, as in Safari.
      fireEvent.click(screen.getByRole('button', { name: 'Remove Delhi' }));
      await new Promise(resolve => requestAnimationFrame(resolve));

      expect(screen.queryByText('Delhi')).toBeNull();
      expect(input).toHaveFocus();
    });
  });
});

describe('ChipGroup', () => {
  it('is a labelled group of independent toggles for filter chips', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ChipGroup type='filter' aria-label='Frameworks' onValueChange={onValueChange}>
        <Chip value='react'>React</Chip>
        <Chip value='vue'>Vue</Chip>
      </ChipGroup>,
    );

    expect(screen.getByRole('group', { name: 'Frameworks' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'React' }));
    await user.click(screen.getByRole('button', { name: 'Vue' }));
    await user.click(screen.getByRole('button', { name: 'React' }));

    expect(onValueChange.mock.calls).toEqual([[['react']], [['react', 'vue']], [['vue']]]);
    expect(screen.getByRole('button', { name: 'React' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'Vue' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('follows a controlled filter value', () => {
    render(
      <ChipGroup type='filter' aria-label='Frameworks' value={['vue']}>
        <Chip value='react'>React</Chip>
        <Chip value='vue'>Vue</Chip>
      </ChipGroup>,
    );

    expect(screen.getByRole('button', { name: 'Vue' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'React' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('is a radiogroup with exactly one checked choice chip', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ChipGroup
        type='choice'
        aria-label='Period'
        defaultValue='Daily'
        onValueChange={onValueChange}
      >
        {SIZES.map(label => (
          <Chip key={label} value={label}>
            {label}
          </Chip>
        ))}
      </ChipGroup>,
    );

    expect(screen.getByRole('radiogroup', { name: 'Period' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Daily' })).toBeChecked();

    await user.click(screen.getByRole('radio', { name: 'Weekly' }));
    expect(screen.getByRole('radio', { name: 'Weekly' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Daily' })).not.toBeChecked();

    // Picking the checked chip again keeps it checked: a choice set can't be emptied.
    await user.click(screen.getByRole('radio', { name: 'Weekly' }));
    expect(screen.getByRole('radio', { name: 'Weekly' })).toBeChecked();
    expect(onValueChange.mock.calls).toEqual([['Weekly']]);
  });

  it('gives a choice group one tab stop, moved and selected by the arrow keys', async () => {
    const user = userEvent.setup();
    render(
      <>
        <ChipGroup type='choice' aria-label='Period' defaultValue='Weekly'>
          {SIZES.map(label => (
            <Chip key={label} value={label}>
              {label}
            </Chip>
          ))}
        </ChipGroup>
        <button type='button'>After</button>
      </>,
    );

    const daily = screen.getByRole('radio', { name: 'Daily' });
    const weekly = screen.getByRole('radio', { name: 'Weekly' });
    const monthly = screen.getByRole('radio', { name: 'Monthly' });

    await user.tab();
    expect(weekly).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
    await user.tab({ shift: true });
    expect(weekly).toHaveFocus();

    await user.keyboard('{ArrowRight}');
    expect(monthly).toHaveFocus();
    expect(monthly).toBeChecked();

    await user.keyboard('{ArrowDown}');
    expect(daily).toHaveFocus();
    expect(daily).toBeChecked();

    await user.keyboard('{ArrowLeft}');
    expect(monthly).toHaveFocus();
    await user.keyboard('{Home}');
    expect(daily).toBeChecked();
    await user.keyboard('{End}');
    expect(monthly).toBeChecked();
    await user.keyboard('{ArrowUp}');
    expect(weekly).toBeChecked();
    expect(weekly).toHaveAttribute('tabindex', '0');
    expect(daily).toHaveAttribute('tabindex', '-1');
    expect(monthly).toHaveAttribute('tabindex', '-1');
  });

  it('leaves modified arrow keys to the browser', async () => {
    const user = userEvent.setup();
    render(
      <ChipGroup type='choice' aria-label='Period' defaultValue='Daily'>
        {SIZES.map(label => (
          <Chip key={label} value={label}>
            {label}
          </Chip>
        ))}
      </ChipGroup>,
    );

    await user.tab();
    await user.keyboard('{Alt>}{ArrowRight}{/Alt}');
    expect(screen.getByRole('radio', { name: 'Daily' })).toHaveFocus();
    expect(screen.getByRole('radio', { name: 'Daily' })).toBeChecked();
  });

  it('puts the tab stop on the first enabled chip when none is checked, and skips disabled chips', async () => {
    const user = userEvent.setup();
    render(
      <ChipGroup type='choice' aria-label='Period'>
        <Chip value='a' disabled>
          A
        </Chip>
        <Chip value='b'>B</Chip>
        <Chip value='c' disabled>
          C
        </Chip>
        <Chip value='d'>D</Chip>
      </ChipGroup>,
    );

    await user.tab();
    expect(screen.getByRole('radio', { name: 'B' })).toHaveFocus();
    expect(screen.getByRole('radio', { name: 'B' })).not.toBeChecked();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'D' })).toHaveFocus();
    expect(screen.getByRole('radio', { name: 'D' })).toBeChecked();
  });

  it('keeps a checked but disabled choice chip looking disabled', () => {
    render(
      <ChipGroup type='choice' aria-label='Period' value='a'>
        <Chip value='a' disabled>
          A
        </Chip>
        <Chip value='b'>B</Chip>
      </ChipGroup>,
    );

    const a = screen.getByRole('radio', { name: 'A' });
    expect(a).toBeChecked();
    expect(a).not.toHaveAttribute('data-selected');
  });

  it('disables every chip when the group is disabled', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ChipGroup type='filter' aria-label='Frameworks' disabled onValueChange={onValueChange}>
        <Chip value='react'>React</Chip>
      </ChipGroup>,
    );

    const chip = screen.getByRole('button', { name: 'React' });
    expect(chip).toBeDisabled();
    await user.click(chip);
    expect(onValueChange).not.toHaveBeenCalled();
  });
});

describe('Chip accessibility', () => {
  it('has no axe violations across types, states and groups', async () => {
    const { container } = render(
      <div>
        <Chip>Filter</Chip>
        <Chip defaultSelected>Selected filter</Chip>
        <Chip type='choice' defaultSelected icon={<Star />}>
          Choice
        </Chip>
        <Chip disabled selected>
          Disabled
        </Chip>
        <Chip type='input' size='xs' onRemove={noop} removeLabel='Remove token'>
          Token
        </Chip>
        <ChipGroup type='filter' aria-label='Status' defaultValue={['b']}>
          <Chip value='a' count={3}>
            Open
          </Chip>
          <Chip value='b' count={12}>
            Closed
          </Chip>
        </ChipGroup>
        <ChipGroup type='choice' aria-label='Period' defaultValue='Daily'>
          {SIZES.map(label => (
            <Chip key={label} value={label}>
              {label}
            </Chip>
          ))}
        </ChipGroup>
      </div>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
