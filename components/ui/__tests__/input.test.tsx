import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Eye, Mail } from 'lucide-react';
import { ChangeEvent, FormEvent, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { Input, InputActionButton, InputActions, InputMessage } from '@/components/ui/input';

import type { TInputSize, TInputState } from '@/components/ui/input';

/** Controlled input with a clear button, mirroring its value. */
function Clearable({ onClear }: { onClear?: () => void }) {
  const [value, setValue] = useState('priya@example.in');
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => setValue(event.target.value);
  const handleClear = () => {
    setValue('');
    onClear?.();
  };

  return <Input aria-label='Email' value={value} onChange={handleChange} onClear={handleClear} />;
}

/** The text input with this accessible name. */
function field(name: string) {
  return screen.getByRole('textbox', { name });
}

/** The bordered field (label element) around the named input. */
function box(name: string) {
  return field(name).closest('label') as HTMLLabelElement;
}

describe('Input', () => {
  it.each<[TInputSize, string]>([
    ['s', 'h-8'],
    ['m', 'h-10'],
    ['l', 'h-12'],
    ['xl', 'h-14'],
  ])('renders size %s at its height', (size, height) => {
    render(<Input aria-label='Name' size={size} />);

    expect(box('Name')).toHaveClass(height);
  });

  it('defaults to the m size and steps it up on narrow screens', () => {
    render(<Input aria-label='Name' />);

    expect(box('Name')).toHaveClass('h-10', '[@media(max-width:768px)]:h-12');
  });

  it.each<[TInputState, string]>([
    ['default', 'border-neutral-200'],
    ['error', 'border-error-600'],
    ['success', 'border-success-600'],
    ['warning', 'border-warning-600'],
  ])('colours the border for the %s state', (state, border) => {
    render(<Input aria-label='Aadhaar' state={state} />);

    expect(box('Aadhaar')).toHaveClass(border);
  });

  it('marks only the error state as invalid', () => {
    render(
      <>
        <Input aria-label='Error' state='error' />
        <Input aria-label='Success' state='success' />
        <Input aria-label='Warning' state='warning' />
        <Input aria-label='Plain' />
      </>,
    );

    expect(field('Error')).toHaveAttribute('aria-invalid', 'true');
    expect(field('Success')).not.toHaveAttribute('aria-invalid');
    expect(field('Warning')).not.toHaveAttribute('aria-invalid');
    expect(field('Plain')).not.toHaveAttribute('aria-invalid');
  });

  it('lets an explicit aria-invalid win over the state', () => {
    render(<Input aria-label='Name' state='error' aria-invalid={false} />);

    expect(field('Name')).toHaveAttribute('aria-invalid', 'false');
  });

  it('focuses the input when the field is clicked and accepts typing', async () => {
    const user = userEvent.setup();
    render(<Input aria-label='Name' prefixIcon={<Mail data-testid='icon' />} />);

    await user.click(screen.getByTestId('icon'));
    expect(field('Name')).toHaveFocus();

    await user.keyboard('Asha');
    expect(field('Name')).toHaveValue('Asha');
  });

  it('shows the clear button only when there is a value, and clearing empties the field', async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    render(<Clearable onClear={onClear} />);

    await user.click(screen.getByRole('button', { name: 'Clear' }));

    expect(onClear).toHaveBeenCalledTimes(1);
    expect(field('Email')).toHaveValue('');
    expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
  });

  it('reaches the clear button with Tab and clears with Enter', async () => {
    const user = userEvent.setup();
    render(<Clearable />);

    await user.tab();
    expect(field('Email')).toHaveFocus();
    await user.tab();
    const clear = screen.getByRole('button', { name: 'Clear' });
    expect(clear).toHaveFocus();
    expect(clear).toHaveClass('focus-visible:outline-2', 'focus-visible:outline-primary-600');

    await user.keyboard('{Enter}');
    expect(field('Email')).toHaveValue('');
  });

  it('renders action buttons in the suffix that are named, reachable and clickable', async () => {
    const user = userEvent.setup();
    const onVoice = vi.fn();
    const onShow = vi.fn();
    render(
      <Input
        aria-label='Password'
        suffix={
          <InputActions data-testid='actions'>
            <InputActionButton aria-label='Voice input' onClick={onVoice}>
              <Mail />
            </InputActionButton>
            <InputActionButton aria-label='Show password' onClick={onShow}>
              <Eye />
            </InputActionButton>
          </InputActions>
        }
      />,
    );

    expect(screen.getByTestId('actions')).toHaveClass('gap-2');
    const voice = screen.getByRole('button', { name: 'Voice input' });
    expect(voice).toHaveAttribute('type', 'button');

    await user.tab();
    await user.tab();
    expect(voice).toHaveFocus();
    await user.keyboard(' ');
    expect(onVoice).toHaveBeenCalledTimes(1);

    await user.tab();
    expect(screen.getByRole('button', { name: 'Show password' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onShow).toHaveBeenCalledTimes(1);
  });

  it('does not submit a form from an action button', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Input
          aria-label='Search'
          suffix={<InputActionButton aria-label='Voice input'>v</InputActionButton>}
        />
      </form>,
    );

    await user.click(screen.getByRole('button', { name: 'Voice input' }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('disables the field and skips it in the tab order', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Input aria-label='Locked' disabled defaultValue='Locked after submission' />
        <Input aria-label='Next' />
      </>,
    );

    expect(field('Locked')).toBeDisabled();
    expect(box('Locked')).toHaveClass('has-[input:disabled]:bg-neutral-200');

    await user.tab();
    expect(field('Next')).toHaveFocus();
  });

  it('forwards className to the input and containerClassName to the field', () => {
    render(<Input aria-label='Name' className='inner' containerClassName='outer' />);

    expect(field('Name')).toHaveClass('inner');
    expect(box('Name')).toHaveClass('outer');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <div>
        <Input aria-label='Name' size='s' />
        <Input aria-label='Email' state='error' aria-describedby='email-msg' />
        <InputMessage id='email-msg' state='error'>
          Enter a valid email.
        </InputMessage>
        <Input aria-label='Locked' disabled defaultValue='Locked' />
        <Clearable />
      </div>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('InputMessage', () => {
  it('renders the text with a decorative icon', () => {
    render(<InputMessage>Twelve digits.</InputMessage>);

    const message = screen.getByText('Twelve digits.');
    expect(message).toHaveClass('mt-1', 'text-neutral-500');
    expect(message.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it.each<[TInputState, string]>([
    ['error', 'text-error-800'],
    ['success', 'text-success-800'],
    ['warning', 'text-warning-800'],
  ])('colours the %s message', (state, colour) => {
    render(<InputMessage state={state}>Message</InputMessage>);

    expect(screen.getByText('Message')).toHaveClass(colour);
  });

  it.each<[TInputSize, string]>([
    ['s', 'text-xs'],
    ['m', 'text-xs'],
    ['l', 'text-sm'],
    ['xl', 'text-sm'],
  ])('sizes the text for %s', (size, text) => {
    render(<InputMessage size={size}>Message</InputMessage>);

    expect(screen.getByText('Message')).toHaveClass(text);
  });

  it('describes the input it is linked to', () => {
    render(
      <>
        <Input aria-label='PAN' aria-describedby='pan-msg' state='error' />
        <InputMessage id='pan-msg' state='error'>
          Enter a valid PAN.
        </InputMessage>
      </>,
    );

    expect(field('PAN')).toHaveAccessibleDescription('Enter a valid PAN.');
  });
});
