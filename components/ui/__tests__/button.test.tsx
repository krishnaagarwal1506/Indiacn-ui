import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Download } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { Button } from '@/components/ui/button';
import { SPINNER_VARIANTS } from '@/components/ui/spinner';

import type { FormEvent, MouseEvent } from 'react';

const VARIANTS = ['filled', 'outline', 'tonal', 'text'] as const;
const COLORS = ['primary', 'danger', 'neutral'] as const;
const SIZES = ['xs', 's', 'm', 'l', 'xl'] as const;

/** The loading spinner inside a button, if any. */
const spinnerOf = (button: HTMLElement) =>
  button.querySelector<HTMLElement>('[data-slot="button-spinner"]');

describe('Button', () => {
  it('renders a native button with the label and no busy or disabled state by default', () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveAttribute('data-slot', 'button');
    expect(button).not.toHaveAttribute('aria-disabled');
    expect(button).not.toHaveAttribute('aria-busy');
    expect(spinnerOf(button)).toBeNull();
  });

  it('defaults to a filled primary m button', () => {
    render(
      <>
        <Button>Default</Button>
        <Button variant='filled' color='primary' size='m'>
          Explicit
        </Button>
      </>,
    );
    expect(screen.getByRole('button', { name: 'Default' }).className).toBe(
      screen.getByRole('button', { name: 'Explicit' }).className,
    );
  });

  it('uses the per-theme semantic tokens for hover, pressed and status text', () => {
    render(
      <>
        <Button>Primary</Button>
        <Button color='danger'>Danger</Button>
        <Button variant='tonal' color='danger'>
          Tonal danger
        </Button>
        <Button variant='text' color='neutral'>
          Text neutral
        </Button>
      </>,
    );
    expect(screen.getByRole('button', { name: 'Primary' })).toHaveClass(
      'hover:bg-primary-hover',
      'active:bg-primary-stronger',
    );
    expect(screen.getByRole('button', { name: 'Danger' })).toHaveClass('active:bg-error-stronger');
    expect(screen.getByRole('button', { name: 'Tonal danger' })).toHaveClass('text-error-text');
    expect(screen.getByRole('button', { name: 'Text neutral' })).toHaveClass(
      'hover:bg-neutral-subtle',
    );
  });

  describe('disabled styling in dark mode', () => {
    // A `dark:text-*` colour has a variant and would beat `data-disabled:text-*`, leaving a
    // disabled button coloured in dark mode (the tonal danger bug). No colour may set one
    // unless it also sets a matching `dark:data-disabled:text-*`.
    it.each(VARIANTS.flatMap(variant => COLORS.map(color => [variant, color] as const)))(
      '%s %s keeps the disabled text colour in dark mode',
      (variant, color) => {
        render(
          <Button variant={variant} color={color} disabled>
            Off
          </Button>,
        );
        const classes = screen.getByRole('button').className.split(/\s+/);
        expect(classes).toContain('data-disabled:text-neutral-900/25');
        const darkText = classes.filter(c => /^dark:text-/.test(c));
        if (darkText.length > 0) {
          expect(classes).toContain('dark:data-disabled:text-neutral-900/25');
        }
      },
    );
  });

  describe('spinner', () => {
    it.each([
      ['filled', 'primary', 'inverse'],
      ['filled', 'danger', 'inverse'],
      ['filled', 'neutral', 'inverse'],
      ['outline', 'primary', 'primary'],
      ['outline', 'danger', 'danger'],
      ['outline', 'neutral', 'primary'],
      ['tonal', 'primary', 'primary'],
      ['tonal', 'danger', 'danger'],
      ['text', 'danger', 'danger'],
      ['text', 'neutral', 'primary'],
    ] as const)('%s %s renders the xs %s Spinner', (variant, color, tone) => {
      render(
        <Button variant={variant} color={color} loading>
          Saving
        </Button>,
      );
      const spinner = spinnerOf(screen.getByRole('button'));
      expect(spinner).not.toBeNull();
      const expected = SPINNER_VARIANTS({ size: 'xs', color: tone }).split(/\s+/);
      expect(spinner).toHaveClass(...expected, 'shrink-0');
    });

    it('keeps the inverse ring white in dark mode, as in the Spinner', () => {
      render(<Button loading>Saving</Button>);
      const spinner = spinnerOf(screen.getByRole('button'))!;
      expect(spinner).toHaveClass(
        '[--spin-1:color-mix(in_srgb,var(--color-white)_25%,transparent)]',
        '[--spin-2:var(--color-white)]',
      );
      expect(spinner.className).not.toMatch(/dark:|neutral-0/);
    });

    it('is decorative: hidden from assistive technology, the button reports busy', () => {
      render(<Button loading>Saving</Button>);
      const button = screen.getByRole('button', { name: 'Saving' });
      const spinner = spinnerOf(button)!;
      expect(button).toHaveAttribute('aria-busy', 'true');
      expect(spinner).toHaveAttribute('aria-hidden', 'true');
      expect(spinner).not.toHaveAttribute('role');
      expect(spinner).toBeEmptyDOMElement();
      expect(screen.queryByRole('status')).toBeNull();
    });

    it('spins at 3.4 speed only when motion is allowed', () => {
      render(<Button loading>Saving</Button>);
      const spinner = spinnerOf(screen.getByRole('button'))!;
      expect(spinner).toHaveClass('motion-safe:animate-[spin_0.9s_linear_infinite]');
      expect(spinner.className).not.toMatch(/(^|\s)animate-/);
      expect(spinner.tagName).toBe('SPAN');
    });
  });

  it('puts icons at 16px in a zero-specificity rule so the caller can resize them', () => {
    render(
      <Button prefixIcon={<Download data-testid='icon' className='size-3.5' />}>Download</Button>,
    );
    const button = screen.getByRole('button', { name: 'Download' });
    expect(button).toHaveClass('[:where(&>svg)]:size-4');
    expect(button.className).not.toMatch(/\[&>svg\]/);
    expect(screen.getByTestId('icon')).toHaveClass('size-3.5');
  });

  it.each(SIZES)('keeps a square icon button at size %s', size => {
    render(
      <Button size={size} iconButton aria-label='Download'>
        <Download />
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Download' });
    expect(button).toHaveClass('p-0');
    expect(button.className).toMatch(/(^|\s)size-(6|8|10|12|14)(\s|$)/);
  });

  it('makes pill buttons fully round, overriding the size radius', () => {
    render(
      <>
        <Button pill>Pill</Button>
        <Button iconButton pill aria-label='Search'>
          <Download />
        </Button>
      </>,
    );
    for (const name of ['Pill', 'Search']) {
      const button = screen.getByRole('button', { name });
      expect(button).toHaveClass('rounded-full');
      expect(button).not.toHaveClass('rounded-md');
    }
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

  it('keeps a focus indicator in forced-colors mode on every button', async () => {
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
    // outline-none removes the outline in forced colors too, where the ring is not drawn.
    for (const button of [text, icon]) expect(button.className).not.toMatch(/outline-none/);
    expect(text).toHaveClass('focus-visible:shadow-focus-ring', 'focus-visible:outline-hidden');
    expect(icon).toHaveClass('focus-visible:outline-2', 'focus-visible:outline-solid');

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

  it('keeps a loading button focusable but inert, with a progress cursor', async () => {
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
    expect(button).toHaveClass('aria-busy:cursor-progress');
    expect(button).not.toHaveAttribute('data-disabled');
    expect(spinnerOf(button)).not.toBeNull();

    await user.tab();
    expect(button).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('treats loading together with disabled as disabled, still showing the spinner', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <>
        <Button loading disabled onClick={onClick}>
          Saving
        </Button>
        <Button>After</Button>
      </>,
    );
    const button = screen.getByRole('button', { name: 'Saving' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('data-disabled');
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(spinnerOf(button)).not.toBeNull();

    await user.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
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

  describe('asChild', () => {
    it('renders the child link with the button styles, icons and label, and no button', () => {
      render(
        <Button
          asChild
          variant='outline'
          prefixIcon={<svg data-testid='prefix' />}
          suffixIcon={<svg data-testid='suffix' />}
        >
          <a href='https://example.com/docs' className='custom'>
            Get started
          </a>
        </Button>,
      );
      const link = screen.getByRole('link', { name: 'Get started' });
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
      expect(link).toHaveAttribute('href', 'https://example.com/docs');
      expect(link).toHaveAttribute('data-slot', 'button');
      expect(link).toHaveClass('custom', 'border-primary-300', 'min-h-10');
      expect(link).not.toHaveAttribute('disabled');

      const children = Array.from(link.children);
      expect(children[0]).toBe(screen.getByTestId('prefix'));
      expect(children[1]).toHaveTextContent('Get started');
      expect(children[children.length - 1]).toBe(screen.getByTestId('suffix'));
    });

    it('activates the link and forwards clicks', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn((event: MouseEvent) => event.preventDefault());
      render(
        <Button asChild onClick={onClick}>
          <a href='https://example.com/docs'>Docs</a>
        </Button>,
      );
      await user.tab();
      expect(screen.getByRole('link')).toHaveFocus();
      await user.keyboard('{Enter}');
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('blocks a disabled link without a native disabled attribute', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(
        <Button asChild disabled onClick={onClick}>
          <a href='https://example.com/docs'>Docs</a>
        </Button>,
      );
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('aria-disabled', 'true');
      expect(link).toHaveAttribute('data-disabled');
      expect(link).not.toHaveAttribute('disabled');

      link.focus();
      await user.keyboard('{Enter}');
      expect(onClick).not.toHaveBeenCalled();
    });

    it("takes a disabled link out of the tab order and never runs the link's own onClick", async () => {
      const user = userEvent.setup();
      const onLinkClick = vi.fn();
      render(
        <>
          <Button asChild disabled>
            <a href='https://example.com/docs' onClick={onLinkClick}>
              Docs
            </a>
          </Button>
          <Button>After</Button>
        </>,
      );
      const link = screen.getByRole('link', { name: 'Docs' });
      expect(link).toHaveAttribute('tabindex', '-1');

      await user.tab();
      expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();

      // Slot runs the child's handler before the button's, so it must not reach the link at all.
      const click = new globalThis.MouseEvent('click', { bubbles: true, cancelable: true });
      link.dispatchEvent(click);
      expect(onLinkClick).not.toHaveBeenCalled();
      expect(click.defaultPrevented).toBe(true);
    });

    it("keeps the link's own onClick when enabled, and blocks it while loading", async () => {
      const user = userEvent.setup();
      const onLinkClick = vi.fn((event: MouseEvent) => event.preventDefault());
      const { rerender } = render(
        <Button asChild>
          <a href='https://example.com/docs' onClick={onLinkClick}>
            Docs
          </a>
        </Button>,
      );
      await user.click(screen.getByRole('link'));
      expect(onLinkClick).toHaveBeenCalledTimes(1);

      rerender(
        <Button asChild loading>
          <a href='https://example.com/docs' onClick={onLinkClick}>
            Docs
          </a>
        </Button>,
      );
      const link = screen.getByRole('link');
      expect(link).not.toHaveAttribute('tabindex');
      await user.click(link);
      expect(onLinkClick).toHaveBeenCalledTimes(1);
    });

    it("lets the child's own classes override the button's", () => {
      render(
        <Button asChild>
          <a href='https://example.com/docs' className='px-2'>
            Docs
          </a>
        </Button>,
      );
      const link = screen.getByRole('link');
      expect(link).toHaveClass('px-2');
      expect(link).not.toHaveClass('px-4');
    });

    it('has no axe violations (no nested interactive content)', async () => {
      const { container } = render(
        <Button asChild suffixIcon={<Download aria-hidden='true' />}>
          <a href='https://example.com/docs'>Get started</a>
        </Button>,
      );
      expect(await axe(container)).toHaveNoViolations();
    });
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
        <Button loading disabled>
          Loading disabled
        </Button>
        <Button iconButton pill aria-label='Download'>
          <Download />
        </Button>
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
