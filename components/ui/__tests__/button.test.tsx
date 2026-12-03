import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Download } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { Button } from '@/components/ui/button';

import type { FormEvent } from 'react';

const SIZES = [
  { size: 'xs', button: ['min-h-6', 'px-3', 'text-xs/4', 'rounded-[0.25rem]'], icon: 'size-6' },
  { size: 's', button: ['min-h-8', 'px-3', 'text-sm/4.5', 'rounded-[0.5rem]'], icon: 'size-8' },
  { size: 'm', button: ['min-h-10', 'px-4', 'text-base/5', 'rounded-[0.5rem]'], icon: 'size-10' },
  { size: 'l', button: ['min-h-12', 'px-5', 'text-base/5', 'rounded-[0.5rem]'], icon: 'size-12' },
  { size: 'xl', button: ['min-h-14', 'px-5', 'text-base/5', 'rounded-[0.5rem]'], icon: 'size-14' },
] as const;

describe('Button', () => {
  it('renders a filled primary m button by default', () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('data-slot', 'button');
    expect(button).toHaveClass('bg-primary-600', 'text-primary-foreground', 'min-h-10', 'px-4');
    expect(button).not.toHaveAttribute('aria-disabled');
  });

  it.each([
    ['filled', 'primary', ['bg-primary-600', 'hover:bg-primary-700', 'active:bg-primary-800']],
    ['filled', 'danger', ['bg-error-600', 'hover:bg-error-700', 'active:bg-error-800']],
    ['outline', 'primary', ['bg-neutral-0', 'border-primary-300', 'text-primary-600']],
    ['outline', 'danger', ['bg-neutral-0', 'border-error-600', 'text-error-800']],
    ['outline', 'neutral', ['bg-neutral-0', 'border-neutral-300', 'text-neutral-900']],
    ['tonal', 'primary', ['bg-primary-100', 'text-primary-600', 'hover:bg-primary-200']],
    ['text', 'primary', ['bg-transparent', 'text-primary-600', 'hover:bg-primary-200']],
    ['text', 'danger', ['bg-transparent', 'text-error-800', 'hover:bg-error-100']],
    ['text', 'neutral', ['bg-transparent', 'text-neutral-900', 'hover:bg-neutral-200']],
  ] as const)('applies the 3.4 %s %s colours', (variant, color, classes) => {
    render(
      <Button variant={variant} color={color}>
        Go
      </Button>,
    );
    expect(screen.getByRole('button')).toHaveClass(...classes);
  });

  it.each(SIZES)('applies size $size to text and icon buttons', ({ size, button, icon }) => {
    render(
      <>
        <Button size={size}>Label</Button>
        <Button size={size} iconButton aria-label='Download'>
          <Download />
        </Button>
      </>,
    );
    expect(screen.getByRole('button', { name: 'Label' })).toHaveClass(...button);
    expect(screen.getByRole('button', { name: 'Download' })).toHaveClass(
      icon,
      'p-0',
      'rounded-[0.5rem]',
    );
  });

  it('makes a pill icon button fully round', () => {
    render(
      <Button iconButton pill aria-label='Search'>
        <Download />
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Search' });
    expect(button).toHaveClass('rounded-full');
    expect(button).not.toHaveClass('rounded-[0.5rem]');
  });

  it('makes a text button fully round with pill', () => {
    render(<Button pill>Pill</Button>);
    const button = screen.getByRole('button', { name: 'Pill' });
    expect(button).toHaveClass('rounded-full');
    expect(button).not.toHaveClass('rounded-[0.5rem]');
  });

  it('renders prefix and suffix icons around the label', () => {
    render(
      <Button prefixIcon={<svg data-testid='prefix' />} suffixIcon={<svg data-testid='suffix' />}>
        Next
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Next' });
    const children = Array.from(button.children);
    expect(children[0]).toBe(screen.getByTestId('prefix'));
    expect(children[children.length - 1]).toBe(screen.getByTestId('suffix'));
  });

  it('activates with click, Enter and Space', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Submit</Button>);

    await user.click(screen.getByRole('button'));
    await user.tab();
    await user.tab({ shift: true });
    expect(screen.getByRole('button')).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('gets the focus ring on keyboard focus, and icon buttons the 3.4 outline', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Button>Text</Button>
        <Button iconButton aria-label='Download'>
          <Download />
        </Button>
      </>,
    );
    const text = screen.getByRole('button', { name: 'Text' });
    const icon = screen.getByRole('button', { name: 'Download' });
    expect(text).toHaveClass('focus-visible:shadow-focus-ring');
    expect(icon).toHaveClass(
      'focus-visible:outline-2',
      'focus-visible:outline-offset-2',
      'focus-visible:outline-primary-600',
      'focus-visible:outline-solid',
    );

    await user.tab();
    expect(text).toHaveFocus();
    await user.tab();
    expect(icon).toHaveFocus();
  });

  it('takes a disabled button out of the tab order and ignores clicks', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <>
        <Button disabled onClick={onClick}>
          Disabled
        </Button>
        <Button>After</Button>
      </>,
    );
    const disabled = screen.getByRole('button', { name: 'Disabled' });
    expect(disabled).toBeDisabled();
    expect(disabled).toHaveAttribute('aria-disabled', 'true');
    expect(disabled).toHaveAttribute('data-disabled');

    await user.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
    await user.click(disabled);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('keeps a loading button focusable but inert, with the spinner and no disabled styling', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button type='submit' loading onClick={onClick}>
          Saving
        </Button>
      </form>,
    );
    const button = screen.getByRole('button', { name: 'Saving' });
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).not.toHaveAttribute('data-disabled');

    const spinner = button.querySelector('div[aria-hidden="true"]');
    expect(spinner).toHaveClass('animate-spin', 'size-4');

    await user.tab();
    expect(button).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('hides the icon of a loading icon button behind the spinner', () => {
    render(
      <Button iconButton loading aria-label='Download'>
        <Download data-testid='icon' />
      </Button>,
    );
    expect(screen.queryByTestId('icon')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download' })).toHaveAttribute('aria-busy', 'true');
  });

  it('has no axe violations across styles, sizes and states', async () => {
    const { container } = render(
      <div>
        <Button>Filled</Button>
        <Button variant='outline' color='danger'>
          Outline
        </Button>
        <Button variant='tonal'>Tonal</Button>
        <Button variant='text' color='neutral'>
          Text
        </Button>
        <Button size='xs' disabled>
          Disabled
        </Button>
        <Button loading>Loading</Button>
        <Button iconButton pill aria-label='Download'>
          <Download />
        </Button>
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
