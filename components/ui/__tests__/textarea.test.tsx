import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ChangeEvent, createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { InputMessage } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

import type { TTextareaStatus } from '@/components/ui/textarea';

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
  it('lets a className height override the size height', () => {
    render(<Textarea aria-label='Reason' size='l' className='h-20' />);

    expect(field('Reason')).toHaveClass('h-20');
    expect(field('Reason')).not.toHaveClass('h-[11.25rem]');
  });

  it('puts containerClassName on the bordered box', () => {
    render(<Textarea aria-label='Reason' containerClassName='rounded-none' />);

    expect(box('Reason')).toHaveClass('rounded-none');
    expect(box('Reason')).not.toHaveClass('rounded-[0.5rem]');
  });

  it('marks the error status invalid and leaves the others valid', () => {
    const { rerender } = render(<Textarea aria-label='Address' status='error' />);
    expect(field('Address')).toHaveAttribute('aria-invalid', 'true');

    rerender(<Textarea aria-label='Address' status='success' />);
    expect(field('Address')).not.toHaveAttribute('aria-invalid');

    rerender(<Textarea aria-label='Address' status='warning' />);
    expect(field('Address')).not.toHaveAttribute('aria-invalid');
  });

  it('lets the caller override aria-invalid', () => {
    render(<Textarea aria-label='Address' status='error' aria-invalid={false} />);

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

  it('forwards a ref to the textarea', () => {
    const ref = createRef<HTMLTextAreaElement>();
    render(<Textarea aria-label='Reason' ref={ref} />);

    expect(ref.current).toBe(field('Reason'));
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

  it('resets an uncontrolled counter with its form', async () => {
    const user = userEvent.setup();
    render(
      <form aria-label='Appeal'>
        <Textarea aria-label='Summary' showCount maxLength={20} defaultValue='Hi' />
      </form>,
    );

    await user.type(field('Summary'), ' there');
    expect(screen.getByText('8 / 20')).toBeInTheDocument();

    (screen.getByRole('form', { name: 'Appeal' }) as HTMLFormElement).reset();
    expect(field('Summary')).toHaveValue('Hi');
    await waitFor(() => expect(screen.getByText('2 / 20')).toBeInTheDocument());
  });

  it('describes the field by its counter, inside the box, without announcing every key', () => {
    render(<Textarea aria-label='Summary' showCount maxLength={50} />);

    const counter = screen.getByText('0 / 50');
    expect(field('Summary')).toHaveAccessibleDescription('0 / 50');
    expect(counter.closest('[aria-live], [role="status"]')).toBeNull();
    expect(box('Summary')).toContainElement(counter);
  });

  it('announces once the limit is reached', async () => {
    const user = userEvent.setup();
    render(<Counted maxLength={3} />);

    const status = screen.getByRole('status');
    await user.type(field('Summary'), 'ab');
    expect(status).toBeEmptyDOMElement();

    await user.type(field('Summary'), 'c');
    expect(status).toHaveTextContent('Character limit of 3 reached');
  });

  it('keeps the counter link when the caller passes aria-describedby', () => {
    render(
      <>
        <Textarea
          aria-label='Summary'
          showCount
          maxLength={50}
          aria-describedby='summary-msg'
          status='error'
        />
        <InputMessage id='summary-msg' status='error'>
          Give more detail.
        </InputMessage>
      </>,
    );

    expect(field('Summary')).toHaveAccessibleDescription('Give more detail. 0 / 50');
  });

  it.each<TTextareaStatus>(['default', 'error', 'success', 'warning'])(
    'links %s helpText with the counter and the caller description',
    status => {
      render(
        <>
          <div id='extra'>Required.</div>
          <Textarea
            aria-label='Summary'
            status={status}
            helpText='Give more detail.'
            showCount
            maxLength={50}
            aria-describedby='extra'
          />
        </>,
      );

      expect(field('Summary')).toHaveAccessibleDescription('Required. Give more detail. 0 / 50');
      expect(screen.getByText('Give more detail.').querySelector('svg')).toHaveAttribute(
        'aria-hidden',
        'true',
      );
    },
  );

  it('shows no counter without maxLength', () => {
    render(<Textarea aria-label='Summary' showCount />);

    expect(field('Summary')).not.toHaveAttribute('aria-describedby');
  });

  it('disables the field', async () => {
    const user = userEvent.setup();
    render(<Textarea aria-label='Locked' disabled defaultValue='Locked text' />);

    expect(field('Locked')).toBeDisabled();

    await user.type(field('Locked'), 'more');
    expect(field('Locked')).toHaveValue('Locked text');
  });

  it('is reached by Tab', async () => {
    const user = userEvent.setup();
    render(<Textarea aria-label='Reason' />);

    await user.tab();

    expect(field('Reason')).toHaveFocus();
  });

  it('has no axe violations with a label, counter, helper and states', async () => {
    const { container } = render(
      <div>
        <Label htmlFor='a'>Grievance</Label>
        <Textarea id='a' showCount maxLength={200} defaultValue='Late' />
        <Label htmlFor='b'>Error</Label>
        <Textarea id='b' status='error' helpText='Give more detail.' />
        <Label htmlFor='c'>Disabled</Label>
        <Textarea id='c' disabled size='s' />
      </div>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
