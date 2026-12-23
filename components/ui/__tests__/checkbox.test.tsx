import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  Checkbox,
  CheckboxContent,
  CheckboxDescription,
  CheckboxField,
  CheckboxGroup,
  CheckboxLabel,
} from '@/components/ui/checkbox';
import { Body2 } from '@/components/ui/typography';

const SIZES = [
  { size: 's', box: 'size-4', gap: 'gap-1', label: 'text-xs' },
  { size: 'm', box: 'size-5', gap: 'gap-2', label: 'text-sm' },
  { size: 'l', box: 'size-6', gap: 'gap-3', label: 'text-base' },
] as const;

const STATUSES = ['helper', 'error', 'warning', 'success', 'info'] as const;

const OPTIONS = ['Email', 'SMS', 'Push'];

/** Checkbox whose state lives in the parent, for the controlled-use test. */
function ControlledCheckbox({
  onChange,
}: {
  onChange: (checked: boolean | 'indeterminate') => void;
}) {
  const [checked, setChecked] = useState<boolean | 'indeterminate'>(false);
  const handleCheckedChange = (value: boolean | 'indeterminate') => {
    setChecked(value);
    onChange(value);
  };
  return (
    <>
      <Checkbox aria-label='Terms' checked={checked} onCheckedChange={handleCheckedChange} />
      <output>{String(checked)}</output>
    </>
  );
}

/** Group whose value lives in the parent, for the controlled group test. */
function ControlledGroup({ onChange }: { onChange: (value: string[]) => void }) {
  const [value, setValue] = useState<string[]>(['Email']);
  const handleValueChange = (next: string[]) => {
    setValue(next);
    onChange(next);
  };
  return (
    <>
      <CheckboxGroup aria-label='Channels' value={value} onValueChange={handleValueChange}>
        {OPTIONS.map(option => (
          <CheckboxField key={option}>
            <Checkbox value={option} />
            <CheckboxContent>
              <CheckboxLabel>{option}</CheckboxLabel>
            </CheckboxContent>
          </CheckboxField>
        ))}
      </CheckboxGroup>
      <output>{value.join(',')}</output>
    </>
  );
}

/** Select-all parent that turns indeterminate when only some children are checked. */
function ParentChild() {
  const [value, setValue] = useState<string[]>(['Email']);
  const parent = value.length === OPTIONS.length ? true : value.length ? 'indeterminate' : false;
  const handleParentChange = (checked: boolean | 'indeterminate') =>
    setValue(checked === true ? OPTIONS : []);
  return (
    <>
      <Checkbox aria-label='Select all' checked={parent} onCheckedChange={handleParentChange} />
      <CheckboxGroup aria-label='Channels' value={value} onValueChange={setValue}>
        {OPTIONS.map(option => (
          <Checkbox key={option} aria-label={option} value={option} />
        ))}
      </CheckboxGroup>
    </>
  );
}

describe('Checkbox', () => {
  it('renders an unchecked checkbox by default', () => {
    render(<Checkbox aria-label='Terms' />);

    const box = screen.getByRole('checkbox', { name: 'Terms' });
    expect(box).toHaveAttribute('aria-checked', 'false');
    expect(box).toHaveAttribute('data-state', 'unchecked');
  });

  it('toggles when clicked', async () => {
    const user = userEvent.setup();
    render(<Checkbox aria-label='Terms' />);
    const box = screen.getByRole('checkbox');

    await user.click(box);
    expect(box).toHaveAttribute('aria-checked', 'true');
    await user.click(box);
    expect(box).toHaveAttribute('aria-checked', 'false');
  });

  it('toggles with Space once focused by Tab', async () => {
    const user = userEvent.setup();
    render(<Checkbox aria-label='Terms' />);
    const box = screen.getByRole('checkbox');

    await user.tab();
    expect(box).toHaveFocus();
    await user.keyboard(' ');
    expect(box).toHaveAttribute('aria-checked', 'true');
    await user.keyboard(' ');
    expect(box).toHaveAttribute('aria-checked', 'false');
  });

  it('does not toggle on Enter (WAI-ARIA checkbox pattern)', async () => {
    const user = userEvent.setup();
    render(<Checkbox aria-label='Terms' />);

    await user.tab();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-checked', 'false');
  });

  it('works uncontrolled with defaultChecked', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Checkbox aria-label='Terms' defaultChecked onCheckedChange={onCheckedChange} />);
    const box = screen.getByRole('checkbox');

    expect(box).toHaveAttribute('aria-checked', 'true');
    await user.click(box);
    expect(box).toHaveAttribute('aria-checked', 'false');
    expect(onCheckedChange).toHaveBeenCalledWith(false);
  });

  it('works controlled', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ControlledCheckbox onChange={onChange} />);

    await user.click(screen.getByRole('checkbox'));
    expect(onChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole('status')).toHaveTextContent('true');
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-checked', 'true');
  });

  it('stays as the parent sets it when controlled and the parent ignores changes', async () => {
    const user = userEvent.setup();
    render(<Checkbox aria-label='Terms' checked={false} />);

    await user.click(screen.getByRole('checkbox'));
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-checked', 'false');
  });

  it('renders the indeterminate state as aria-checked="mixed" with the dash mark', () => {
    render(<Checkbox aria-label='Some' checked='indeterminate' />);
    const box = screen.getByRole('checkbox');

    expect(box).toHaveAttribute('aria-checked', 'mixed');
    expect(box).toHaveAttribute('data-state', 'indeterminate');
    const [check, dash] = box.querySelectorAll('svg');
    expect(check).toHaveClass('group-data-[state=indeterminate]:hidden');
    expect(dash).not.toHaveClass('group-data-[state=indeterminate]:hidden');
  });

  it('keeps the mark mounted when unchecked so the box keeps its baseline', () => {
    render(<Checkbox aria-label='Terms' />);
    const box = screen.getByRole('checkbox');

    expect(box.querySelectorAll('svg')).toHaveLength(2);
    expect(box.querySelector('svg')).toHaveClass('group-data-[state=unchecked]:opacity-0');
  });

  it('cannot be toggled when disabled', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Checkbox aria-label='Terms' disabled onCheckedChange={onCheckedChange} />);
    const box = screen.getByRole('checkbox');

    expect(box).toBeDisabled();
    await user.click(box);
    await user.tab();
    expect(box).not.toHaveFocus();
    expect(onCheckedChange).not.toHaveBeenCalled();
    expect(box).toHaveAttribute('aria-checked', 'false');
  });

  it('sets aria-invalid and the error hook when error is set', () => {
    render(<Checkbox aria-label='Terms' error />);
    const box = screen.getByRole('checkbox');

    expect(box).toHaveAttribute('aria-invalid', 'true');
    expect(box).toHaveAttribute('data-error');
    expect(box).toHaveClass('data-[error]:data-[state=unchecked]:border-error!');
  });

  it('drops the error state when disabled', () => {
    render(<Checkbox aria-label='Terms' error disabled />);

    expect(screen.getByRole('checkbox')).not.toHaveAttribute('aria-invalid');
  });

  it('defaults to medium (20px) and steps m up on small screens', () => {
    render(<Checkbox aria-label='Terms' />);

    expect(screen.getByRole('checkbox')).toHaveClass('size-5', 'mobile:size-6');
  });

  it.each(SIZES)(
    'applies the $size size to the box, gap and label',
    ({ size, box, gap, label }) => {
      render(
        <CheckboxField size={size}>
          <Checkbox />
          <CheckboxContent>
            <CheckboxLabel>Label</CheckboxLabel>
          </CheckboxContent>
        </CheckboxField>,
      );

      const control = screen.getByRole('checkbox', { name: 'Label' });
      expect(control).toHaveClass(box);
      expect(control.parentElement).toHaveClass(gap);
      expect(screen.getByText('Label').closest('label')).toHaveClass(label);
    },
  );

  it('lets a size on the checkbox override the field size', () => {
    render(
      <CheckboxField size='l'>
        <Checkbox size='s' aria-label='Terms' />
      </CheckboxField>,
    );

    expect(screen.getByRole('checkbox')).toHaveClass('size-4');
  });

  it('keeps a consumer className last', () => {
    render(<Checkbox aria-label='Terms' className='size-8' />);

    const box = screen.getByRole('checkbox');
    expect(box).toHaveClass('size-8');
    expect(box).not.toHaveClass('size-5');
  });
});

describe('CheckboxField', () => {
  it('links the label to the box, so clicking the label toggles it', async () => {
    const user = userEvent.setup();
    render(
      <CheckboxField>
        <Checkbox />
        <CheckboxContent>
          <CheckboxLabel>Accept terms</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>,
    );

    const box = screen.getByRole('checkbox', { name: 'Accept terms' });
    const label = screen.getByText('Accept terms');
    expect(label).toHaveAttribute('for', box.id);
    await user.click(label);
    expect(box).toHaveAttribute('aria-checked', 'true');
  });

  it('uses a given id for the box and the label', () => {
    render(
      <CheckboxField id='terms'>
        <Checkbox />
        <CheckboxContent>
          <CheckboxLabel>Accept terms</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>,
    );

    expect(screen.getByRole('checkbox')).toHaveAttribute('id', 'terms');
    expect(screen.getByText('Accept terms')).toHaveAttribute('for', 'terms');
  });

  it('describes the box with the description through aria-describedby', () => {
    render(
      <CheckboxField>
        <Checkbox />
        <CheckboxContent>
          <CheckboxLabel>Newsletter</CheckboxLabel>
          <CheckboxDescription>Sent once a week.</CheckboxDescription>
        </CheckboxContent>
      </CheckboxField>,
    );

    const box = screen.getByRole('checkbox', { name: 'Newsletter' });
    expect(box).toHaveAccessibleDescription('Sent once a week.');
    expect(box.getAttribute('aria-describedby')).toBe(
      screen.getByText('Sent once a week.').closest('[id]')?.id,
    );
  });

  it('has no aria-describedby without a description', () => {
    render(
      <CheckboxField>
        <Checkbox />
        <CheckboxContent>
          <CheckboxLabel>Newsletter</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>,
    );

    expect(screen.getByRole('checkbox')).not.toHaveAttribute('aria-describedby');
  });

  it('passes error to the box as aria-invalid', () => {
    render(
      <CheckboxField error>
        <Checkbox />
        <CheckboxContent>
          <CheckboxLabel required>Terms</CheckboxLabel>
          <CheckboxDescription status='error'>Required.</CheckboxDescription>
        </CheckboxContent>
      </CheckboxField>,
    );

    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('disables the box and marks the row when disabled', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <CheckboxField disabled>
        <Checkbox />
        <CheckboxContent>
          <CheckboxLabel>Terms</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>,
    );

    const box = screen.getByRole('checkbox');
    expect(box).toBeDisabled();
    expect(container.firstChild).toHaveAttribute('data-disabled');
    await user.click(screen.getByText('Terms'));
    expect(box).toHaveAttribute('aria-checked', 'false');
  });

  it('shows a hidden required marker and an icon after the label text', () => {
    render(
      <CheckboxField>
        <Checkbox />
        <CheckboxContent>
          <CheckboxLabel required icon={<svg data-testid='icon' />}>
            Terms
          </CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>,
    );

    const marker = screen.getByText('*');
    expect(marker).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('checkbox')).toHaveAccessibleName('Terms');
  });

  it('makes the box required when the label shows the required marker', () => {
    const { rerender } = render(
      <CheckboxField>
        <Checkbox />
        <CheckboxContent>
          <CheckboxLabel required>Terms</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>,
    );

    expect(screen.getByRole('checkbox')).toBeRequired();
    rerender(
      <CheckboxField>
        <Checkbox />
        <CheckboxContent>
          <CheckboxLabel>Terms</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>,
    );
    expect(screen.getByRole('checkbox')).not.toBeRequired();
  });

  it('keeps a caller aria-describedby and links every description', () => {
    render(
      <>
        <Body2 id='hint'>Read the terms first.</Body2>
        <CheckboxField>
          <Checkbox aria-describedby='hint' />
          <CheckboxContent>
            <CheckboxLabel>Terms</CheckboxLabel>
            <CheckboxDescription>Sent once a week.</CheckboxDescription>
            <CheckboxDescription status='error'>Required.</CheckboxDescription>
          </CheckboxContent>
        </CheckboxField>
      </>,
    );

    expect(screen.getByRole('checkbox')).toHaveAccessibleDescription(
      'Read the terms first. Sent once a week. Required.',
    );
  });

  it('toggles when the description or the row around the text is clicked', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <CheckboxField onClick={onClick}>
        <Checkbox />
        <CheckboxContent>
          <CheckboxLabel>Terms</CheckboxLabel>
          <CheckboxDescription>Sent once a week.</CheckboxDescription>
        </CheckboxContent>
      </CheckboxField>,
    );

    const box = screen.getByRole('checkbox');
    await user.click(screen.getByText('Sent once a week.'));
    expect(box).toHaveAttribute('aria-checked', 'true');
    // The label and the box toggle once each, not twice.
    await user.click(screen.getByText('Terms'));
    expect(box).toHaveAttribute('aria-checked', 'false');
    await user.click(box);
    expect(box).toHaveAttribute('aria-checked', 'true');
    expect(onClick).toHaveBeenCalled();
  });

  it('puts the control after the text with reverse', () => {
    const { container } = render(
      <CheckboxField reverse>
        <Checkbox />
        <CheckboxContent>
          <CheckboxLabel>Terms</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>,
    );

    expect(container.firstChild).toHaveClass('flex-row-reverse');
  });

  it.each(STATUSES)('renders the %s description tone with an icon', status => {
    render(
      <CheckboxField>
        <Checkbox />
        <CheckboxContent>
          <CheckboxLabel>Terms</CheckboxLabel>
          <CheckboxDescription status={status}>Text</CheckboxDescription>
        </CheckboxContent>
      </CheckboxField>,
    );

    const description = screen.getByText('Text');
    expect(description.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('checkbox')).toHaveAccessibleDescription('Text');
  });
});

describe('CheckboxGroup', () => {
  it('renders a named group', () => {
    render(
      <CheckboxGroup aria-label='Channels'>
        <Checkbox aria-label='Email' value='Email' />
      </CheckboxGroup>,
    );

    expect(screen.getByRole('group', { name: 'Channels' })).toBeInTheDocument();
  });

  it('keeps its value uncontrolled from defaultValue', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <CheckboxGroup aria-label='Channels' defaultValue={['SMS']} onValueChange={onValueChange}>
        {OPTIONS.map(option => (
          <Checkbox key={option} aria-label={option} value={option} />
        ))}
      </CheckboxGroup>,
    );

    expect(screen.getByRole('checkbox', { name: 'SMS' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('checkbox', { name: 'Email' })).toHaveAttribute(
      'aria-checked',
      'false',
    );
    await user.click(screen.getByRole('checkbox', { name: 'Email' }));
    expect(onValueChange).toHaveBeenLastCalledWith(['SMS', 'Email']);
    await user.click(screen.getByRole('checkbox', { name: 'SMS' }));
    expect(onValueChange).toHaveBeenLastCalledWith(['Email']);
    expect(screen.getByRole('checkbox', { name: 'SMS' })).toHaveAttribute('aria-checked', 'false');
  });

  it('follows a controlled value', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ControlledGroup onChange={onChange} />);

    await user.click(screen.getByRole('checkbox', { name: 'Push' }));
    expect(onChange).toHaveBeenLastCalledWith(['Email', 'Push']);
    expect(screen.getByRole('status')).toHaveTextContent('Email,Push');
    await user.keyboard(' ');
    expect(screen.getByRole('status')).toHaveTextContent('Email');
  });

  it('does not change when the controlled value is not updated', async () => {
    const user = userEvent.setup();
    render(
      <CheckboxGroup aria-label='Channels' value={['Email']}>
        <Checkbox aria-label='Email' value='Email' />
      </CheckboxGroup>,
    );

    await user.click(screen.getByRole('checkbox'));
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-checked', 'true');
  });

  it('shares size, disabled and error with every checkbox inside', () => {
    render(
      <CheckboxGroup aria-label='Channels' size='l' disabled error>
        {OPTIONS.map(option => (
          <CheckboxField key={option}>
            <Checkbox value={option} />
            <CheckboxContent>
              <CheckboxLabel>{option}</CheckboxLabel>
            </CheckboxContent>
          </CheckboxField>
        ))}
      </CheckboxGroup>,
    );

    for (const box of screen.getAllByRole('checkbox')) {
      expect(box).toHaveClass('size-6');
      expect(box).toBeDisabled();
      expect(box).not.toHaveAttribute('aria-invalid');
    }
  });

  it('passes the error state to every checkbox inside', () => {
    render(
      <CheckboxGroup aria-label='Channels' error>
        <Checkbox aria-label='Email' value='Email' />
      </CheckboxGroup>,
    );

    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('lays options in a row when horizontal', () => {
    render(
      <CheckboxGroup aria-label='Channels' orientation='horizontal'>
        <Checkbox aria-label='Email' value='Email' />
      </CheckboxGroup>,
    );

    expect(screen.getByRole('group')).toHaveClass('flex-row');
  });

  it('drives a parent checkbox to mixed, checked and unchecked', async () => {
    const user = userEvent.setup();
    render(<ParentChild />);
    const parent = screen.getByRole('checkbox', { name: 'Select all' });

    expect(parent).toHaveAttribute('aria-checked', 'mixed');
    await user.click(parent);
    expect(parent).toHaveAttribute('aria-checked', 'true');
    for (const option of OPTIONS) {
      expect(screen.getByRole('checkbox', { name: option })).toHaveAttribute(
        'aria-checked',
        'true',
      );
    }
    await user.click(parent);
    expect(parent).toHaveAttribute('aria-checked', 'false');
    await user.click(screen.getByRole('checkbox', { name: 'SMS' }));
    expect(parent).toHaveAttribute('aria-checked', 'mixed');
  });
});

describe('Checkbox a11y', () => {
  it('has no axe violations across sizes, states, descriptions and a group', async () => {
    const { container } = render(
      <main>
        {SIZES.map(({ size }) => (
          <CheckboxField key={size} size={size}>
            <Checkbox defaultChecked />
            <CheckboxContent>
              <CheckboxLabel required icon={<svg />}>
                Size {size}
              </CheckboxLabel>
              <CheckboxDescription>Description</CheckboxDescription>
            </CheckboxContent>
          </CheckboxField>
        ))}
        {STATUSES.map(status => (
          <CheckboxField key={status} error={status === 'error'}>
            <Checkbox />
            <CheckboxContent>
              <CheckboxLabel>{status}</CheckboxLabel>
              <CheckboxDescription status={status}>{status} text</CheckboxDescription>
            </CheckboxContent>
          </CheckboxField>
        ))}
        <CheckboxField disabled>
          <Checkbox checked='indeterminate' />
          <CheckboxContent>
            <CheckboxLabel>Disabled</CheckboxLabel>
          </CheckboxContent>
        </CheckboxField>
        <Checkbox aria-label='Control only' />
        <ParentChild />
      </main>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
