import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Eye, Mail } from 'lucide-react';
import { ChangeEvent, FormEvent, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { Input, InputActionButton, InputActions, InputMessage } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import type { TInputStatus } from '@/components/ui/input';

/** Controlled input with a clear button, mirroring its value. */
function Clearable({
  onClear,
  initial = 'priya@example.in',
}: {
  onClear?: () => void;
  initial?: string | number;
}) {
  const [value, setValue] = useState<string | number>(initial);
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

describe('Input', () => {
  it('marks only the error status as invalid', () => {
    render(
      <>
        <Input aria-label='Error' status='error' />
        <Input aria-label='Success' status='success' />
        <Input aria-label='Warning' status='warning' />
        <Input aria-label='Plain' />
      </>,
    );

    expect(field('Error')).toHaveAttribute('aria-invalid', 'true');
    expect(field('Success')).not.toHaveAttribute('aria-invalid');
    expect(field('Warning')).not.toHaveAttribute('aria-invalid');
    expect(field('Plain')).not.toHaveAttribute('aria-invalid');
  });

  it('lets an explicit aria-invalid win over the status', () => {
    render(<Input aria-label='Name' status='error' aria-invalid={false} />);

    expect(field('Name')).toHaveAttribute('aria-invalid', 'false');
  });

  it('takes its name from a <Label htmlFor> only, not from its action buttons', () => {
    render(
      <>
        <Label htmlFor='email'>Email</Label>
        <Input
          id='email'
          value='priya@example.in'
          onChange={vi.fn()}
          onClear={vi.fn()}
          suffix={<InputActionButton aria-label='Show password'>v</InputActionButton>}
        />
      </>,
    );

    expect(field('Email')).toHaveAccessibleName('Email');
    expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
  });

  it('focuses the input when the field padding or icon is pressed and accepts typing', async () => {
    const user = userEvent.setup();
    render(<Input aria-label='Name' prefixIcon={<Mail data-testid='icon' />} />);

    await user.click(screen.getByTestId('icon'));
    expect(field('Name')).toHaveFocus();

    field('Name').blur();
    await user.click(field('Name').parentElement as HTMLElement);
    expect(field('Name')).toHaveFocus();

    await user.keyboard('Asha');
    expect(field('Name')).toHaveValue('Asha');
  });

  it('does not steal a press on an action button', async () => {
    const user = userEvent.setup();
    const onShow = vi.fn();
    render(
      <Input
        aria-label='Password'
        suffix={
          <InputActionButton aria-label='Show password' onClick={onShow}>
            <Eye />
          </InputActionButton>
        }
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(onShow).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Show password' })).toHaveFocus();
  });

  it('ignores presses on a disabled field', () => {
    render(<Input aria-label='Locked' disabled />);

    fireEvent.mouseDown(field('Locked').parentElement as HTMLElement);
    expect(field('Locked')).not.toHaveFocus();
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

  it('returns focus to the input after clearing with the keyboard', async () => {
    const user = userEvent.setup();
    render(<Clearable />);

    await user.tab();
    expect(field('Email')).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Clear' })).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(field('Email')).toHaveValue('');
    expect(field('Email')).toHaveFocus();
  });

  it('treats 0 as a value: shows the clear button and no stray text', () => {
    const { container } = render(<Clearable initial={0} />);

    expect(field('Email')).toHaveValue('0');
    expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
    expect(container).not.toHaveTextContent('0');
  });

  it('renders action buttons in the suffix that are named, reachable and clickable', async () => {
    const user = userEvent.setup();
    const onVoice = vi.fn();
    const onShow = vi.fn();
    render(
      <Input
        aria-label='Password'
        suffix={
          <InputActions>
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

    await user.tab();
    expect(field('Next')).toHaveFocus();
  });

  it('forwards className to the input and containerClassName to the field', () => {
    render(<Input aria-label='Name' className='inner' containerClassName='outer' />);

    expect(field('Name')).toHaveClass('inner');
    expect(field('Name').parentElement).toHaveClass('outer');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <div>
        <Input aria-label='Name' size='s' />
        <Label htmlFor='a11y-email'>Email</Label>
        <Input id='a11y-email' status='error' aria-describedby='email-msg' />
        <InputMessage id='email-msg' status='error'>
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
    expect(message.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it.each<TInputStatus>(['default', 'error', 'success', 'warning'])(
    'describes the input it is linked to (%s)',
    status => {
      render(
        <>
          <Input aria-label='PAN' aria-describedby='pan-msg' status={status} />
          <InputMessage id='pan-msg' status={status}>
            Enter a valid PAN.
          </InputMessage>
        </>,
      );

      expect(field('PAN')).toHaveAccessibleDescription('Enter a valid PAN.');
    },
  );
});
