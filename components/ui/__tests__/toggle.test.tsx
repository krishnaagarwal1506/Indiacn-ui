import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  Toggle,
  ToggleContent,
  ToggleDescription,
  ToggleField,
  ToggleLabel,
  ToggleList,
  ToggleListItem,
} from '@/components/ui/toggle';

const SIZES = [
  { size: 's', track: ['h-[18px]', 'w-8'], thumb: 'size-3.5' },
  { size: 'm', track: ['h-[22px]', 'w-10'], thumb: 'size-[18px]' },
  { size: 'l', track: ['h-7', 'w-12'], thumb: 'size-[22px]' },
] as const;

const STATUSES = ['helper', 'error', 'warning', 'success', 'info'] as const;

/** Classes a size adds under the `mobile:` variant (max-width 768px), without the prefix. */
const mobileClasses = (el: Element) =>
  [...el.classList].filter(c => c.startsWith('mobile:')).map(c => c.slice('mobile:'.length));

/** Toggle whose state lives in the parent, for the controlled-use test. */
function ControlledToggle({ onChange }: { onChange: (checked: boolean) => void }) {
  const [checked, setChecked] = useState(false);
  const handleCheckedChange = (value: boolean) => {
    setChecked(value);
    onChange(value);
  };
  return (
    <>
      <Toggle aria-label='Dark mode' checked={checked} onCheckedChange={handleCheckedChange} />
      <output>{checked ? 'on' : 'off'}</output>
    </>
  );
}

describe('Toggle', () => {
  it('renders a switch that is off by default', () => {
    render(<Toggle aria-label='Wi-Fi' />);

    const toggle = screen.getByRole('switch', { name: 'Wi-Fi' });
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    expect(toggle).toHaveAttribute('data-state', 'unchecked');
  });

  it('switches on and off when clicked', async () => {
    const user = userEvent.setup();
    render(<Toggle aria-label='Wi-Fi' />);
    const toggle = screen.getByRole('switch');

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'true');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'false');
  });

  it('switches with Space once focused by Tab', async () => {
    const user = userEvent.setup();
    render(<Toggle aria-label='Wi-Fi' />);
    const toggle = screen.getByRole('switch');

    await user.tab();
    expect(toggle).toHaveFocus();
    await user.keyboard(' ');
    expect(toggle).toHaveAttribute('aria-checked', 'true');
    await user.keyboard(' ');
    expect(toggle).toHaveAttribute('aria-checked', 'false');
  });

  it('works uncontrolled from defaultChecked', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Toggle aria-label='Bluetooth' defaultChecked onCheckedChange={onCheckedChange} />);
    const toggle = screen.getByRole('switch');

    expect(toggle).toHaveAttribute('aria-checked', 'true');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    expect(onCheckedChange).toHaveBeenCalledWith(false);
  });

  it('works controlled through checked and onCheckedChange', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ControlledToggle onChange={onChange} />);

    await user.click(screen.getByRole('switch', { name: 'Dark mode' }));
    expect(onChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('status')).toHaveTextContent('on');
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true');
  });

  it('stays put when controlled without a change handler', async () => {
    const user = userEvent.setup();
    render(<Toggle aria-label='Locked' checked />);
    const toggle = screen.getByRole('switch');

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'true');
  });

  it('does not change when disabled', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Toggle aria-label='Location' disabled onCheckedChange={onCheckedChange} />);
    const toggle = screen.getByRole('switch');

    expect(toggle).toBeDisabled();
    await user.click(toggle);
    await user.keyboard(' ');
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it.each(SIZES)('applies the $size track and thumb size', ({ size, track, thumb }) => {
    render(<Toggle aria-label='Sized' size={size} />);
    const toggle = screen.getByRole('switch');

    expect(toggle).toHaveClass(...track);
    expect(toggle.firstElementChild).toHaveClass(thumb);
  });

  it('steps m up to the l track and thumb at 768px and below, and leaves s and l alone', () => {
    render(
      <>
        <Toggle aria-label='s' size='s' />
        <Toggle aria-label='m' size='m' />
        <Toggle aria-label='l' size='l' />
      </>,
    );
    const [s, m, l] = screen.getAllByRole('switch');
    const lThumb = l.firstElementChild!;

    // m's mobile: classes are exactly l's track size and thumb size/offset.
    expect(mobileClasses(m)).toEqual(['h-7', 'w-12']);
    expect(l).toHaveClass('h-7', 'w-12');
    expect(mobileClasses(m.firstElementChild!)).toEqual([
      'size-[22px]',
      'left-[3px]',
      'data-[state=checked]:translate-x-5',
    ]);
    expect(lThumb).toHaveClass('size-[22px]', 'left-[3px]', 'data-[state=checked]:translate-x-5');
    expect(mobileClasses(s)).toEqual([]);
    expect(mobileClasses(l)).toEqual([]);
  });

  it('steps the m field gap, label and description type up to l at 768px and below', () => {
    const { container } = render(
      <ToggleField size='m'>
        <Toggle />
        <ToggleContent>
          <ToggleLabel>Label</ToggleLabel>
          <ToggleDescription>Description</ToggleDescription>
        </ToggleContent>
      </ToggleField>,
    );

    expect(mobileClasses(container.firstElementChild!)).toEqual(['gap-3']);
    expect(mobileClasses(screen.getByText('Label'))).toEqual(['text-base', 'leading-5']);
    expect(mobileClasses(screen.getByText('Description'))).toEqual([
      'text-sm',
      'leading-[18px]',
      '[&>svg]:size-[18px]',
    ]);
  });

  it('pairs the focus ring with outline-hidden so forced-colors mode still shows focus', () => {
    render(<Toggle aria-label='Default size' />);
    const toggle = screen.getByRole('switch');

    expect(toggle).toHaveClass('h-[22px]', 'w-10', 'focus-visible:outline-hidden');
    expect(toggle).not.toHaveClass('focus-visible:outline-none');
    expect(toggle.className).toContain('focus-visible:shadow-');
  });

  it('keeps the off track at neutral-500 for a 3:1 boundary', () => {
    render(<Toggle aria-label='Off' />);

    expect(screen.getByRole('switch')).toHaveClass('bg-neutral-500');
  });

  it('turns transitions off under prefers-reduced-motion', () => {
    render(<Toggle aria-label='Motion' />);
    const toggle = screen.getByRole('switch');

    expect(toggle).toHaveClass('motion-reduce:transition-none');
    expect(toggle.firstElementChild).toHaveClass('motion-reduce:transition-none');
  });

  it('sets aria-required when required', () => {
    render(<Toggle aria-label='Consent' required />);

    expect(screen.getByRole('switch')).toHaveAttribute('aria-required', 'true');
  });

  it('merges a custom className', () => {
    render(<Toggle aria-label='Custom' className='custom-class' />);

    expect(screen.getByRole('switch')).toHaveClass('custom-class');
  });
});

describe('ToggleField', () => {
  it('links the label to the control so clicking the label toggles it', async () => {
    const user = userEvent.setup();
    render(
      <ToggleField>
        <Toggle />
        <ToggleContent>
          <ToggleLabel>SMS notifications</ToggleLabel>
        </ToggleContent>
      </ToggleField>,
    );
    const toggle = screen.getByRole('switch', { name: 'SMS notifications' });

    expect(screen.getByLabelText('SMS notifications')).toBe(toggle);
    await user.click(screen.getByText('SMS notifications'));
    expect(toggle).toHaveAttribute('aria-checked', 'true');
  });

  it('uses a given id for the control and the label', () => {
    render(
      <ToggleField id='alerts'>
        <Toggle />
        <ToggleLabel>Alerts</ToggleLabel>
      </ToggleField>,
    );

    expect(screen.getByRole('switch')).toHaveAttribute('id', 'alerts');
    expect(screen.getByText('Alerts').closest('label')).toHaveAttribute('for', 'alerts');
  });

  it('points aria-describedby at the description', () => {
    render(
      <ToggleField>
        <Toggle />
        <ToggleContent>
          <ToggleLabel>Email alerts</ToggleLabel>
          <ToggleDescription>Sent to your registered address.</ToggleDescription>
        </ToggleContent>
      </ToggleField>,
    );

    expect(screen.getByRole('switch')).toHaveAccessibleDescription(
      'Sent to your registered address.',
    );
  });

  it('drops aria-describedby when the description is removed', () => {
    const { rerender } = render(
      <ToggleField>
        <Toggle />
        <ToggleLabel>Email alerts</ToggleLabel>
        <ToggleDescription>Helper</ToggleDescription>
      </ToggleField>,
    );
    expect(screen.getByRole('switch')).toHaveAttribute('aria-describedby');

    rerender(
      <ToggleField>
        <Toggle />
        <ToggleLabel>Email alerts</ToggleLabel>
      </ToggleField>,
    );
    expect(screen.getByRole('switch')).not.toHaveAttribute('aria-describedby');
  });

  it('describes the toggle with every description, in order', () => {
    render(
      <ToggleField>
        <Toggle />
        <ToggleContent>
          <ToggleLabel>Location</ToggleLabel>
          <ToggleDescription>Used for nearby offices.</ToggleDescription>
          <ToggleDescription status='warning'>Shared with your department.</ToggleDescription>
        </ToggleContent>
      </ToggleField>,
    );

    expect(screen.getByRole('switch')).toHaveAccessibleDescription(
      'Used for nearby offices. Shared with your department.',
    );
  });

  it('keeps the remaining description when another unmounts', () => {
    const { rerender } = render(
      <ToggleField>
        <Toggle />
        <ToggleLabel>Location</ToggleLabel>
        <ToggleDescription>First</ToggleDescription>
        <ToggleDescription>Second</ToggleDescription>
      </ToggleField>,
    );

    rerender(
      <ToggleField>
        <Toggle />
        <ToggleLabel>Location</ToggleLabel>
        <ToggleDescription>First</ToggleDescription>
      </ToggleField>,
    );
    expect(screen.getByRole('switch')).toHaveAccessibleDescription('First');
  });

  it("merges the caller's aria-describedby with the field's descriptions", () => {
    render(
      <>
        {/* eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- plain external description for the test */}
        <p id='policy'>See the data policy.</p>
        <ToggleField>
          <Toggle aria-describedby='policy' />
          <ToggleLabel>Analytics</ToggleLabel>
          <ToggleDescription>Helps improve the service.</ToggleDescription>
        </ToggleField>
      </>,
    );

    expect(screen.getByRole('switch')).toHaveAccessibleDescription(
      'See the data policy. Helps improve the service.',
    );
  });

  it('makes the toggle required (aria-required) when the label is required', () => {
    const { rerender } = render(
      <ToggleField>
        <Toggle />
        <ToggleLabel required>Accept terms</ToggleLabel>
      </ToggleField>,
    );
    expect(screen.getByRole('switch', { name: 'Accept terms' })).toHaveAttribute(
      'aria-required',
      'true',
    );

    rerender(
      <ToggleField>
        <Toggle />
        <ToggleLabel>Accept terms</ToggleLabel>
      </ToggleField>,
    );
    expect(screen.getByRole('switch')).not.toHaveAttribute('aria-required', 'true');
  });

  it('makes the toggle required from ToggleField required', () => {
    render(
      <ToggleField required>
        <Toggle />
        <ToggleLabel>Accept terms</ToggleLabel>
      </ToggleField>,
    );

    expect(screen.getByRole('switch')).toHaveAttribute('aria-required', 'true');
  });

  it.each(STATUSES)('renders the %s description with its icon hidden', status => {
    render(
      <ToggleField>
        <Toggle />
        <ToggleLabel>Label</ToggleLabel>
        <ToggleDescription status={status}>{`${status} text`}</ToggleDescription>
      </ToggleField>,
    );
    const description = screen.getByText(`${status} text`);

    expect(description.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('switch')).toHaveAccessibleDescription(`${status} text`);
  });

  it('disables the control and keeps the label from toggling it', async () => {
    const user = userEvent.setup();
    render(
      <ToggleField disabled>
        <Toggle defaultChecked />
        <ToggleContent>
          <ToggleLabel>Roaming</ToggleLabel>
        </ToggleContent>
      </ToggleField>,
    );
    const toggle = screen.getByRole('switch', { name: 'Roaming' });

    expect(toggle).toBeDisabled();
    await user.click(screen.getByText('Roaming'));
    expect(toggle).toHaveAttribute('aria-checked', 'true');
  });

  it.each(SIZES)('passes the $size size down to the toggle', ({ size, track }) => {
    render(
      <ToggleField size={size}>
        <Toggle />
        <ToggleLabel>Sized field</ToggleLabel>
      </ToggleField>,
    );

    expect(screen.getByRole('switch')).toHaveClass(...track);
  });

  it('shows the required marker and icon after the label text, hidden from assistive tech', () => {
    render(
      <ToggleField>
        <Toggle />
        <ToggleLabel required icon={<svg data-testid='label-icon' />}>
          Accept terms
        </ToggleLabel>
      </ToggleField>,
    );
    const label = screen.getByText('Accept terms').closest('label')!;
    const marker = screen.getByText('*');

    expect(marker).toHaveAttribute('aria-hidden', 'true');
    expect(label.lastElementChild).toContainElement(screen.getByTestId('label-icon'));
    expect(screen.getByRole('switch')).toHaveAccessibleName('Accept terms');
  });

  it('reverses the layout', () => {
    const { container } = render(
      <ToggleField reverse>
        <Toggle />
        <ToggleLabel>Reversed</ToggleLabel>
      </ToggleField>,
    );

    expect(container.firstElementChild).toHaveClass('flex-row-reverse');
  });
});

describe('ToggleListItem', () => {
  it('toggles when any part of the row is clicked', async () => {
    const user = userEvent.setup();
    render(
      <ToggleList>
        <ToggleListItem label='Push notifications' />
      </ToggleList>,
    );
    const toggle = screen.getByRole('switch', { name: 'Push notifications' });

    await user.click(screen.getByText('Push notifications'));
    expect(toggle).toHaveAttribute('aria-checked', 'true');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'false');
  });

  it('only toggles from the control when rowToggles is false', async () => {
    const user = userEvent.setup();
    render(
      <ToggleList>
        <ToggleListItem label='Auto-update' rowToggles={false} />
      </ToggleList>,
    );
    const toggle = screen.getByRole('switch', { name: 'Auto-update' });

    await user.click(screen.getByText('Auto-update'));
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'true');
  });

  it('passes toggleProps through and respects disabled', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <ToggleList>
        <ToggleListItem
          label='Sync'
          toggleProps={{ defaultChecked: true, disabled: true, onCheckedChange }}
        />
      </ToggleList>,
    );
    const toggle = screen.getByRole('switch', { name: 'Sync' });

    expect(toggle).toBeDisabled();
    await user.click(screen.getByText('Sync'));
    expect(toggle).toHaveAttribute('aria-checked', 'true');
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it('blocks pointer input on a disabled row and greys its text', () => {
    render(
      <ToggleList>
        <ToggleListItem label='Sync' toggleProps={{ disabled: true }} />
        <ToggleListItem label='Backup' />
      </ToggleList>,
    );
    const disabledRow = screen.getByText('Sync').closest('label')!;
    const row = screen.getByText('Backup').closest('label')!;

    expect(disabledRow).toHaveClass('pointer-events-none', 'text-neutral/25');
    expect(disabledRow).not.toHaveClass('opacity-60');
    expect(row).toHaveClass('cursor-auto', 'hover:bg-neutral-subtle', 'active:bg-neutral-300');
  });

  it("uses UX4G's dark neutral-emphasis (#404040, dark neutral-200) for the pressed row and thumb", () => {
    render(
      <ToggleList>
        <ToggleListItem label='Backup' />
      </ToggleList>,
    );
    // The dark ramp isn't a mirror at 300: dark neutral-300 is #525252, but 3.4's
    // dark bg-neutral-emphasis is neutral-700 (#404040), which is our dark neutral-200.
    const row = screen.getByText('Backup').closest('label')!;
    const thumb = screen.getByRole('switch').firstElementChild!;
    expect(row).toHaveClass('dark:active:bg-neutral-200');
    expect(thumb).toHaveClass('dark:group-enabled:group-active:bg-neutral-200');
  });

  it('renders rows as list items reachable with Tab and Space', async () => {
    const user = userEvent.setup();
    render(
      <ToggleList aria-label='Settings'>
        <ToggleListItem label='One' />
        <ToggleListItem label='Two' />
      </ToggleList>,
    );

    expect(screen.getByRole('list', { name: 'Settings' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    await user.tab();
    await user.tab();
    expect(screen.getByRole('switch', { name: 'Two' })).toHaveFocus();
    await user.keyboard(' ');
    expect(screen.getByRole('switch', { name: 'Two' })).toHaveAttribute('aria-checked', 'true');
  });
});

describe('Toggle accessibility', () => {
  it('has no axe violations across the field, sizes, statuses and list', async () => {
    const { container } = render(
      <div>
        {SIZES.map(({ size }) => (
          <ToggleField key={size} size={size}>
            <Toggle defaultChecked />
            <ToggleContent>
              <ToggleLabel required>{`Size ${size}`}</ToggleLabel>
              <ToggleDescription>Helper text</ToggleDescription>
            </ToggleContent>
          </ToggleField>
        ))}
        {STATUSES.map(status => (
          <ToggleField key={status}>
            <Toggle />
            <ToggleContent>
              <ToggleLabel>{`Status ${status}`}</ToggleLabel>
              <ToggleDescription status={status}>{status}</ToggleDescription>
            </ToggleContent>
          </ToggleField>
        ))}
        <ToggleField disabled>
          <Toggle />
          <ToggleLabel>Disabled</ToggleLabel>
        </ToggleField>
        <ToggleField>
          <Toggle />
          <ToggleContent>
            <ToggleLabel required>Two descriptions</ToggleLabel>
            <ToggleDescription>First</ToggleDescription>
            <ToggleDescription status='info'>Second</ToggleDescription>
          </ToggleContent>
        </ToggleField>
        <Toggle aria-label='Bare control' />
        <ToggleList aria-label='Settings'>
          <ToggleListItem label='Row toggles' />
          <ToggleListItem label='Control only' rowToggles={false} />
        </ToggleList>
      </div>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
