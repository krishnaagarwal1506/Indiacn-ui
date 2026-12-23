import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  RadioGroup,
  RadioGroupContent,
  RadioGroupDescription,
  RadioGroupField,
  RadioGroupItem,
  RadioGroupLabel,
} from '@/components/ui/radio-group';
import { Body2 } from '@/components/ui/typography';

const SIZES = [
  { size: 's', mark: 'size-4', gap: 'gap-1', label: 'text-xs' },
  { size: 'm', mark: 'size-5', gap: 'gap-2', label: 'text-sm' },
  { size: 'l', mark: 'size-6', gap: 'gap-3', label: 'text-base' },
] as const;

const STATUSES = ['helper', 'error', 'warning', 'success', 'info'] as const;

const OPTIONS = ['Hindi', 'English', 'Tamil'];

/** Fields with a label each, for the group tests. */
function Options({ disabledOption }: { disabledOption?: string }) {
  return OPTIONS.map(option => (
    <RadioGroupField key={option} disabled={option === disabledOption || undefined}>
      <RadioGroupItem value={option} />
      <RadioGroupContent>
        <RadioGroupLabel>{option}</RadioGroupLabel>
      </RadioGroupContent>
    </RadioGroupField>
  ));
}

/** Group whose value lives in the parent, for the controlled test. */
function ControlledGroup({ onChange }: { onChange: (value: string) => void }) {
  const [value, setValue] = useState('English');
  const handleValueChange = (next: string) => {
    setValue(next);
    onChange(next);
  };
  return (
    <>
      <RadioGroup aria-label='Language' value={value} onValueChange={handleValueChange}>
        <Options />
      </RadioGroup>
      <output>{value}</output>
    </>
  );
}

/**
 * Presses an arrow key the way a person does: Radix moves focus on a timer and selects the
 * newly focused radio only while the arrow key is still down, so keyup comes after.
 */
async function pressArrow(user: ReturnType<typeof userEvent.setup>, key: string) {
  await user.keyboard(`{${key}>}`);
  await user.keyboard(`{/${key}}`);
}

describe('RadioGroup', () => {
  it('renders a named radiogroup with nothing selected by default', () => {
    render(
      <RadioGroup aria-label='Language'>
        <Options />
      </RadioGroup>,
    );

    expect(screen.getByRole('radiogroup', { name: 'Language' })).toBeInTheDocument();
    for (const radio of screen.getAllByRole('radio')) {
      expect(radio).toHaveAttribute('aria-checked', 'false');
    }
  });

  it('selects an option on click', async () => {
    const user = userEvent.setup();
    render(
      <RadioGroup aria-label='Language'>
        <Options />
      </RadioGroup>,
    );

    await user.click(screen.getByRole('radio', { name: 'English' }));

    expect(screen.getByRole('radio', { name: 'English' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'Hindi' })).toHaveAttribute('aria-checked', 'false');
  });

  it('is one tab stop and Arrow keys move the selection (roving focus)', async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type='button'>Before</button>
        <RadioGroup aria-label='Language' defaultValue='Hindi'>
          <Options />
        </RadioGroup>
        <button type='button'>After</button>
      </>,
    );

    await user.click(screen.getByRole('button', { name: 'Before' }));
    await user.tab();
    const hindi = screen.getByRole('radio', { name: 'Hindi' });
    const english = screen.getByRole('radio', { name: 'English' });
    const tamil = screen.getByRole('radio', { name: 'Tamil' });
    expect(hindi).toHaveFocus();

    await pressArrow(user, 'ArrowDown');
    expect(english).toHaveFocus();
    expect(english).toHaveAttribute('aria-checked', 'true');
    expect(hindi).toHaveAttribute('aria-checked', 'false');

    await pressArrow(user, 'ArrowRight');
    expect(tamil).toHaveFocus();
    expect(tamil).toHaveAttribute('aria-checked', 'true');

    await pressArrow(user, 'ArrowUp');
    expect(english).toHaveFocus();
    expect(english).toHaveAttribute('aria-checked', 'true');

    await user.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
  });

  it('selects the focused option with Space', async () => {
    const user = userEvent.setup();
    render(
      <RadioGroup aria-label='Language'>
        <Options />
      </RadioGroup>,
    );

    await user.tab();
    expect(screen.getByRole('radio', { name: 'Hindi' })).toHaveFocus();
    await user.keyboard(' ');
    expect(screen.getByRole('radio', { name: 'Hindi' })).toHaveAttribute('aria-checked', 'true');
  });

  it('works uncontrolled with defaultValue and reports changes', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <RadioGroup aria-label='Language' defaultValue='Tamil' onValueChange={onValueChange}>
        <Options />
      </RadioGroup>,
    );

    expect(screen.getByRole('radio', { name: 'Tamil' })).toHaveAttribute('aria-checked', 'true');
    await user.click(screen.getByRole('radio', { name: 'Hindi' }));
    expect(onValueChange).toHaveBeenCalledWith('Hindi');
    expect(screen.getByRole('radio', { name: 'Hindi' })).toHaveAttribute('aria-checked', 'true');
  });

  it('follows a controlled value', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ControlledGroup onChange={onChange} />);

    expect(screen.getByRole('radio', { name: 'English' })).toHaveAttribute('aria-checked', 'true');
    await user.click(screen.getByRole('radio', { name: 'Tamil' }));
    expect(onChange).toHaveBeenCalledWith('Tamil');
    expect(screen.getByRole('status')).toHaveTextContent('Tamil');
    expect(screen.getByRole('radio', { name: 'Tamil' })).toHaveAttribute('aria-checked', 'true');
  });

  it('does not change when the controlled value is not updated', async () => {
    const user = userEvent.setup();
    render(
      <RadioGroup aria-label='Language' value='Hindi'>
        <Options />
      </RadioGroup>,
    );

    await user.click(screen.getByRole('radio', { name: 'Tamil' }));
    expect(screen.getByRole('radio', { name: 'Hindi' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'Tamil' })).toHaveAttribute('aria-checked', 'false');
  });

  it('sets aria-invalid on the group and the error hook on each item when error is set', () => {
    render(
      <RadioGroup aria-label='Language' error>
        <Options />
      </RadioGroup>,
    );

    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-invalid', 'true');
    for (const radio of screen.getAllByRole('radio')) {
      expect(radio).toHaveAttribute('data-error');
    }
  });

  it('has no aria-invalid without error, and drops it when the group is disabled', () => {
    const { rerender } = render(
      <RadioGroup aria-label='Language'>
        <Options />
      </RadioGroup>,
    );
    expect(screen.getByRole('radiogroup')).not.toHaveAttribute('aria-invalid');

    rerender(
      <RadioGroup aria-label='Language' error disabled>
        <Options />
      </RadioGroup>,
    );
    expect(screen.getByRole('radiogroup')).not.toHaveAttribute('aria-invalid');
    expect(screen.getByRole('radio', { name: 'Hindi' })).not.toHaveAttribute('data-error');
  });

  it('cannot be changed when the whole group is disabled', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <RadioGroup aria-label='Language' disabled defaultValue='Hindi' onValueChange={onValueChange}>
        <Options />
      </RadioGroup>,
    );

    for (const radio of screen.getAllByRole('radio')) expect(radio).toBeDisabled();
    await user.click(screen.getByRole('radio', { name: 'Tamil' }));
    await user.click(screen.getByText('English'));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole('radio', { name: 'Hindi' })).toHaveAttribute('aria-checked', 'true');
  });

  it('skips a single disabled item with the keyboard and ignores clicks on it', async () => {
    const user = userEvent.setup();
    render(
      <RadioGroup aria-label='Language' defaultValue='Hindi'>
        <Options disabledOption='English' />
      </RadioGroup>,
    );

    const english = screen.getByRole('radio', { name: 'English' });
    expect(english).toBeDisabled();
    expect(english.closest('[data-disabled]')).toBeInTheDocument();

    await user.tab();
    expect(screen.getByRole('radio', { name: 'Hindi' })).toHaveFocus();
    await pressArrow(user, 'ArrowDown');
    expect(screen.getByRole('radio', { name: 'Tamil' })).toHaveFocus();
    expect(screen.getByRole('radio', { name: 'Tamil' })).toHaveAttribute('aria-checked', 'true');

    await user.click(english);
    expect(english).toHaveAttribute('aria-checked', 'false');
    expect(screen.getByRole('radio', { name: 'Tamil' })).toHaveAttribute('aria-checked', 'true');
  });

  it('lays options in a row when horizontal', () => {
    render(
      <RadioGroup aria-label='Consent' orientation='horizontal'>
        <Options />
      </RadioGroup>,
    );

    const group = screen.getByRole('radiogroup');
    expect(group).toHaveClass('flex', 'flex-row');
    expect(group).toHaveAttribute('aria-orientation', 'horizontal');
  });
});

describe('RadioGroupItem', () => {
  it('keeps the dot mounted when unchecked so it can fade in', () => {
    render(
      <RadioGroup aria-label='Language'>
        <RadioGroupItem value='a' aria-label='A' />
      </RadioGroup>,
    );

    const radio = screen.getByRole('radio');
    expect(radio).toHaveAttribute('data-state', 'unchecked');
    expect(radio.querySelector('span')).toHaveAttribute('data-state', 'unchecked');
  });

  it('defaults to medium (20px) and steps m up on small screens', () => {
    render(
      <RadioGroup aria-label='Language'>
        <RadioGroupItem value='a' aria-label='A' />
      </RadioGroup>,
    );

    expect(screen.getByRole('radio')).toHaveClass('size-5', 'mobile:size-6');
  });

  it.each(SIZES)(
    'applies the $size size to the mark, gap and label',
    ({ size, mark, gap, label }) => {
      render(
        <RadioGroup aria-label='Size' size={size}>
          <RadioGroupField>
            <RadioGroupItem value='a' />
            <RadioGroupContent>
              <RadioGroupLabel>Label</RadioGroupLabel>
            </RadioGroupContent>
          </RadioGroupField>
        </RadioGroup>,
      );

      const radio = screen.getByRole('radio', { name: 'Label' });
      expect(radio).toHaveClass(mark);
      expect(radio.parentElement).toHaveClass(gap);
      expect(screen.getByText('Label').closest('label')).toHaveClass(label);
    },
  );

  it('lets a size on the field or the item override the group size', () => {
    render(
      <RadioGroup aria-label='Size' size='l'>
        <RadioGroupField size='s'>
          <RadioGroupItem value='a' aria-label='Field' />
        </RadioGroupField>
        <RadioGroupItem value='b' size='m' aria-label='Item' />
      </RadioGroup>,
    );

    expect(screen.getByRole('radio', { name: 'Field' })).toHaveClass('size-4');
    expect(screen.getByRole('radio', { name: 'Item' })).toHaveClass('size-5');
  });

  it('keeps a consumer className last', () => {
    render(
      <RadioGroup aria-label='Language'>
        <RadioGroupItem value='a' aria-label='A' className='size-8' />
      </RadioGroup>,
    );

    const radio = screen.getByRole('radio');
    expect(radio).toHaveClass('size-8');
    expect(radio).not.toHaveClass('size-5');
  });
});

describe('RadioGroupField', () => {
  it('links the label to its item, so clicking the label selects it', async () => {
    const user = userEvent.setup();
    render(
      <RadioGroup aria-label='Language'>
        <Options />
      </RadioGroup>,
    );

    const english = screen.getByRole('radio', { name: 'English' });
    const label = screen.getByText('English');
    expect(label).toHaveAttribute('for', english.id);
    await user.click(label);
    expect(english).toHaveAttribute('aria-checked', 'true');
  });

  it('uses a given id for the item and the label', () => {
    render(
      <RadioGroup aria-label='Language'>
        <RadioGroupField id='lang-hi'>
          <RadioGroupItem value='hi' />
          <RadioGroupContent>
            <RadioGroupLabel>Hindi</RadioGroupLabel>
          </RadioGroupContent>
        </RadioGroupField>
      </RadioGroup>,
    );

    expect(screen.getByRole('radio')).toHaveAttribute('id', 'lang-hi');
    expect(screen.getByText('Hindi')).toHaveAttribute('for', 'lang-hi');
  });

  it('describes the item with the description through aria-describedby', () => {
    render(
      <RadioGroup aria-label='Plan'>
        <RadioGroupField>
          <RadioGroupItem value='basic' />
          <RadioGroupContent>
            <RadioGroupLabel>Basic</RadioGroupLabel>
            <RadioGroupDescription>Free, up to 5 a month.</RadioGroupDescription>
          </RadioGroupContent>
        </RadioGroupField>
      </RadioGroup>,
    );

    const radio = screen.getByRole('radio', { name: 'Basic' });
    expect(radio).toHaveAccessibleDescription('Free, up to 5 a month.');
    expect(radio.getAttribute('aria-describedby')).toBe(
      screen.getByText('Free, up to 5 a month.').closest('[id]')?.id,
    );
  });

  it('keeps a caller aria-describedby and links every description', () => {
    render(
      <>
        <Body2 id='hint'>Pick the plan you pay for.</Body2>
        <RadioGroup aria-label='Plan'>
          <RadioGroupField>
            <RadioGroupItem value='basic' aria-describedby='hint' />
            <RadioGroupContent>
              <RadioGroupLabel>Basic</RadioGroupLabel>
              <RadioGroupDescription>Free, up to 5 a month.</RadioGroupDescription>
              <RadioGroupDescription status='warning'>Ends in March.</RadioGroupDescription>
            </RadioGroupContent>
          </RadioGroupField>
        </RadioGroup>
      </>,
    );

    expect(screen.getByRole('radio', { name: 'Basic' })).toHaveAccessibleDescription(
      'Pick the plan you pay for. Free, up to 5 a month. Ends in March.',
    );
  });

  it('selects the option when its description or the row around the text is clicked', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <RadioGroup aria-label='Plan' onValueChange={onValueChange}>
        <RadioGroupField>
          <RadioGroupItem value='basic' />
          <RadioGroupContent>
            <RadioGroupLabel>Basic</RadioGroupLabel>
            <RadioGroupDescription>Free, up to 5 a month.</RadioGroupDescription>
          </RadioGroupContent>
        </RadioGroupField>
        <RadioGroupField>
          <RadioGroupItem value='pro' />
          <RadioGroupContent>
            <RadioGroupLabel>Pro</RadioGroupLabel>
          </RadioGroupContent>
        </RadioGroupField>
      </RadioGroup>,
    );

    await user.click(screen.getByText('Free, up to 5 a month.'));
    expect(screen.getByRole('radio', { name: 'Basic' })).toBeChecked();
    await user.click(screen.getByText('Pro'));
    expect(screen.getByRole('radio', { name: 'Pro' })).toBeChecked();
    expect(onValueChange.mock.calls).toEqual([['basic'], ['pro']]);
  });

  it('announces a required group with aria-required on the radiogroup', () => {
    render(
      <RadioGroup aria-label='Plan' required>
        <Options />
      </RadioGroup>,
    );

    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-required', 'true');
  });

  it('has no aria-describedby without a description', () => {
    render(
      <RadioGroup aria-label='Language'>
        <Options />
      </RadioGroup>,
    );

    expect(screen.getByRole('radio', { name: 'Hindi' })).not.toHaveAttribute('aria-describedby');
  });

  it.each(STATUSES)('renders a %s description with its icon', status => {
    render(
      <RadioGroup aria-label='Status'>
        <RadioGroupField>
          <RadioGroupItem value='a' />
          <RadioGroupContent>
            <RadioGroupLabel>Label</RadioGroupLabel>
            <RadioGroupDescription status={status}>{status} text</RadioGroupDescription>
          </RadioGroupContent>
        </RadioGroupField>
      </RadioGroup>,
    );

    const description = screen.getByText(`${status} text`);
    expect(description.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('radio')).toHaveAccessibleDescription(`${status} text`);
  });

  it('passes error from a field to its item only', () => {
    render(
      <RadioGroup aria-label='Language'>
        <RadioGroupField error>
          <RadioGroupItem value='a' aria-label='A' />
        </RadioGroupField>
        <RadioGroupItem value='b' aria-label='B' />
      </RadioGroup>,
    );

    expect(screen.getByRole('radio', { name: 'A' })).toHaveAttribute('data-error');
    expect(screen.getByRole('radio', { name: 'B' })).not.toHaveAttribute('data-error');
  });

  it('shows a hidden required marker and an icon after the label text', () => {
    render(
      <RadioGroup aria-label='Notify'>
        <RadioGroupField>
          <RadioGroupItem value='email' />
          <RadioGroupContent>
            <RadioGroupLabel required icon={<svg data-testid='bell' />}>
              Email
            </RadioGroupLabel>
          </RadioGroupContent>
        </RadioGroupField>
      </RadioGroup>,
    );

    expect(screen.getByRole('radio', { name: 'Email' })).toBeInTheDocument();
    expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByTestId('bell').parentElement).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('RadioGroup a11y', () => {
  it('has no axe violations across sizes, states and descriptions', async () => {
    const { container } = render(
      <main>
        {SIZES.map(({ size }) => (
          <RadioGroup key={size} aria-label={`Size ${size}`} size={size} defaultValue='a'>
            <RadioGroupField>
              <RadioGroupItem value='a' />
              <RadioGroupContent>
                <RadioGroupLabel required icon={<svg />}>
                  Size {size}
                </RadioGroupLabel>
                <RadioGroupDescription>Description</RadioGroupDescription>
              </RadioGroupContent>
            </RadioGroupField>
          </RadioGroup>
        ))}
        <RadioGroup aria-label='Statuses' error>
          {STATUSES.map(status => (
            <RadioGroupField key={status}>
              <RadioGroupItem value={status} />
              <RadioGroupContent>
                <RadioGroupLabel>{status}</RadioGroupLabel>
                <RadioGroupDescription status={status}>{status} text</RadioGroupDescription>
              </RadioGroupContent>
            </RadioGroupField>
          ))}
        </RadioGroup>
        <RadioGroup aria-label='Disabled' disabled defaultValue='Hindi'>
          <Options />
        </RadioGroup>
        <RadioGroup aria-label='Control only' orientation='horizontal'>
          <RadioGroupItem value='a' aria-label='Control only' />
        </RadioGroup>
      </main>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
