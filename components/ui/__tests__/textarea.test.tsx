import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ChangeEvent, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { InputMessage } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

import type { TTextareaSize } from '@/components/ui/textarea';

/** Controlled textarea with a counter, mirroring its value. */
function Counted({ maxLength = 10 }: { maxLength?: number }) {
  const [value, setValue] = useState('');
  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => setValue(event.target.value);

  return (
    <Textarea
      aria-label='Summary'
      showCount
      maxLength={maxLength}
      value={value}
      onChange={handleChange}
    />
  );
}

/** The textarea with this accessible name. */
function field(name: string) {
  return screen.getByRole('textbox', { name }) as HTMLTextAreaElement;
}

/** The bordered box around the named textarea. */
function box(name: string) {
  return field(name).parentElement as HTMLDivElement;
}

describe('Textarea', () => {
  it.each<[TTextareaSize, string, string]>([
    ['s', 'h-[6.25rem]', 'text-sm'],
    ['m', 'h-[9.0625rem]', 'text-sm'],
    ['l', 'h-[11.25rem]', 'text-base'],
  ])('renders size %s at its height and text size', (size, height, text) => {
    render(<Textarea aria-label='Reason' size={size} />);

    expect(field('Reason')).toHaveClass(height, text);
  });

  it('defaults to the m size and steps its text up on narrow screens', () => {
    render(<Textarea aria-label='Reason' />);

    expect(field('Reason')).toHaveClass(
      'h-[9.0625rem]',
      'text-sm',
      '[@media(max-width:768px)]:text-base',
    );
  });

  it('lets a className height override the size height', () => {
    render(<Textarea aria-label='Reason' size='l' className='h-20' />);

    expect(field('Reason')).toHaveClass('h-20');
    expect(field('Reason')).not.toHaveClass('h-[11.25rem]');
  });

  it('puts containerClassName on the bordered box', () => {
    render(<Textarea aria-label='Reason' containerClassName='rounded-none' />);

    expect(box('Reason')).toHaveClass('rounded-none', 'border');
    expect(box('Reason')).not.toHaveClass('rounded-[0.5rem]');
  });

  it.each([
    ['default', 'border-neutral-200'],
    ['error', 'border-error-600'],
    ['success', 'border-success-600'],
    ['warning', 'border-warning-600'],
  ] as const)('colours the border for the %s state', (state, border) => {
    render(<Textarea aria-label='Address' state={state} />);

    expect(box('Address')).toHaveClass(border);
  });

  it('marks the error state invalid and leaves the others valid', () => {
    const { rerender } = render(<Textarea aria-label='Address' state='error' />);
    expect(field('Address')).toHaveAttribute('aria-invalid', 'true');

    rerender(<Textarea aria-label='Address' state='success' />);
    expect(field('Address')).not.toHaveAttribute('aria-invalid');

    rerender(<Textarea aria-label='Address' state='warning' />);
    expect(field('Address')).not.toHaveAttribute('aria-invalid');
  });

  it('lets the caller override aria-invalid', () => {
    render(<Textarea aria-label='Address' state='error' aria-invalid={false} />);

    expect(field('Address')).toHaveAttribute('aria-invalid', 'false');
  });

  it('accepts typing and calls onChange', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<Textarea aria-label='Reason' onChange={handleChange} />);

    await user.type(field('Reason'), 'Late');

    expect(field('Reason')).toHaveValue('Late');
    expect(handleChange).toHaveBeenCalledTimes(4);
  });

  it('updates a controlled counter as you type and stops at maxLength', async () => {
    const user = userEvent.setup();
    render(<Counted maxLength={5} />);

    expect(screen.getByText('0 / 5')).toBeInTheDocument();

    await user.type(field('Summary'), 'abc');
    expect(screen.getByText('3 / 5')).toBeInTheDocument();

    await user.type(field('Summary'), 'defgh');
    expect(field('Summary')).toHaveValue('abcde');
    expect(screen.getByText('5 / 5')).toBeInTheDocument();
  });

  it('updates an uncontrolled counter as you type', async () => {
    const user = userEvent.setup();
    render(<Textarea aria-label='Summary' showCount maxLength={20} defaultValue='Hi' />);

    expect(screen.getByText('2 / 20')).toBeInTheDocument();

    await user.type(field('Summary'), ' there');
    expect(screen.getByText('8 / 20')).toBeInTheDocument();
  });

  it('describes the field by its polite counter, inside the box', () => {
    render(<Textarea aria-label='Summary' showCount maxLength={50} />);

    const counter = screen.getByText('0 / 50');
    expect(field('Summary')).toHaveAttribute('aria-describedby', counter.id);
    expect(field('Summary')).toHaveAccessibleDescription('0 / 50');
    expect(counter).toHaveAttribute('aria-live', 'polite');
    expect(box('Summary')).toContainElement(counter);
    expect(counter).toHaveClass('absolute', 'right-3', 'bottom-0');
  });

  it('shows no counter without maxLength', () => {
    render(<Textarea aria-label='Summary' showCount />);

    expect(field('Summary')).not.toHaveAttribute('aria-describedby');
  });

  it('disables the field and fills the box', async () => {
    const user = userEvent.setup();
    render(<Textarea aria-label='Locked' disabled defaultValue='Locked text' />);

    expect(field('Locked')).toBeDisabled();
    expect(box('Locked')).toHaveClass('has-[textarea:disabled]:bg-neutral-200');

    await user.type(field('Locked'), 'more');
    expect(field('Locked')).toHaveValue('Locked text');
  });

  it('is reached by Tab and shows the focus outline on the box', async () => {
    const user = userEvent.setup();
    render(<Textarea aria-label='Reason' />);

    await user.tab();

    expect(field('Reason')).toHaveFocus();
    expect(box('Reason')).toHaveClass(
      'focus-within:outline-2',
      'focus-within:outline-primary-600',
      'focus-within:border-neutral-0!',
    );
  });

  it('has no axe violations with a label, counter, helper and states', async () => {
    const { container } = render(
      <div>
        <Label htmlFor='a'>Grievance</Label>
        <Textarea id='a' showCount maxLength={200} defaultValue='Late' />
        <Label htmlFor='b'>Error</Label>
        <Textarea id='b' state='error' aria-describedby='b-msg' />
        <InputMessage id='b-msg' state='error'>
          Give more detail.
        </InputMessage>
        <Label htmlFor='c'>Disabled</Label>
        <Textarea id='c' disabled size='s' />
      </div>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
