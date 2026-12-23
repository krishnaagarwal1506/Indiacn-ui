import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  Tooltip,
  TOOLTIP_PLACEMENTS,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

import type { ComponentProps } from 'react';

/** Radix Popper measures with ResizeObserver, which jsdom lacks. */
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeAll(() => {
  globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;
});

/** A button with a tooltip that opens with no delay. */
function Example(props: Omit<ComponentProps<typeof TooltipContent>, 'children'>) {
  return (
    <TooltipProvider delayDuration={0}>
      <Tooltip>
        <TooltipTrigger>Save</TooltipTrigger>
        <TooltipContent {...props}>Saves your draft</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

/** The visible tooltip box (Radix also renders a visually hidden copy with role tooltip). */
const getContent = () => document.querySelector<HTMLElement>('[data-side]');

describe('Tooltip', () => {
  it('is closed until the trigger is hovered or focused', () => {
    render(<Example />);

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).not.toHaveAccessibleDescription();
  });

  it('opens on keyboard focus and describes the trigger', async () => {
    const user = userEvent.setup();
    render(<Example />);

    await user.tab();

    const trigger = screen.getByRole('button', { name: 'Save' });
    expect(trigger).toHaveFocus();
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Saves your draft');
    expect(trigger).toHaveAccessibleDescription('Saves your draft');
  });

  it('closes on Escape', async () => {
    const user = userEvent.setup();
    render(<Example />);

    await user.tab();
    expect(await screen.findByRole('tooltip')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toHaveFocus();
  });

  it('opens on hover', async () => {
    const user = userEvent.setup();
    render(<Example />);

    await user.hover(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('tooltip')).toHaveTextContent('Saves your draft');
  });

  it('uses the UX4G 3.4 neutral style, size s and a 12x6 arrow by default', async () => {
    const user = userEvent.setup();
    render(<Example />);

    await user.tab();
    await screen.findByRole('tooltip');

    const content = getContent();
    expect(content).toHaveClass(
      'bg-inverse',
      'text-inverse-foreground',
      'px-2',
      'py-1',
      'rounded-[0.25rem]',
      'font-normal',
      'text-sm',
      'leading-5',
      'max-w-[min(17.5rem,calc(100vw-1.5rem))]',
    );

    const arrow = content?.querySelector('[data-slot=tooltip-arrow]');
    expect(arrow).toHaveAttribute('width', '12');
    expect(arrow).toHaveAttribute('height', '6');
    expect(arrow).toHaveClass('fill-inverse');
  });

  it('renders size xs at 12/16', async () => {
    const user = userEvent.setup();
    render(<Example size='xs' />);

    await user.tab();
    await screen.findByRole('tooltip');

    expect(getContent()).toHaveClass('text-xs', 'leading-4');
    expect(getContent()).not.toHaveClass('text-sm');
  });

  it('opens top-center by default', async () => {
    const user = userEvent.setup();
    render(<Example avoidCollisions={false} />);

    await user.tab();
    await screen.findByRole('tooltip');

    expect(getContent()).toHaveAttribute('data-side', 'top');
    expect(getContent()).toHaveAttribute('data-align', 'center');
  });

  it.each([
    ['top-left', 'top', 'start'],
    ['top-center', 'top', 'center'],
    ['top-right', 'top', 'end'],
    ['bottom-left', 'bottom', 'start'],
    ['bottom-center', 'bottom', 'center'],
    ['bottom-right', 'bottom', 'end'],
    ['left-center', 'left', 'center'],
    ['right-center', 'right', 'center'],
  ] as const)('opens placement %s on side %s, aligned %s', async (placement, side, align) => {
    const user = userEvent.setup();
    render(<Example placement={placement} avoidCollisions={false} />);

    await user.tab();
    await screen.findByRole('tooltip');

    expect(getContent()).toHaveAttribute('data-side', side);
    expect(getContent()).toHaveAttribute('data-align', align);
  });

  it('offers exactly the eight UX4G placements', () => {
    expect(Object.keys(TOOLTIP_PLACEMENTS)).toHaveLength(8);
  });

  it('opens on hover with no delay by default, as in 3.4', async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger>Save</TooltipTrigger>
          <TooltipContent>Saves your draft</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );

    await user.hover(screen.getByRole('button', { name: 'Save' }));

    // No waiting: Radix's own default would hold this for 700ms.
    expect(screen.getByRole('tooltip')).toHaveTextContent('Saves your draft');
  });

  it('still honours an explicit delayDuration', async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider delayDuration={500}>
        <Tooltip>
          <TooltipTrigger>Save</TooltipTrigger>
          <TooltipContent>Saves your draft</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );

    await user.hover(screen.getByRole('button', { name: 'Save' }));

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Saves your draft');
  });

  it('passes sideOffset through to the positioning', async () => {
    const user = userEvent.setup();
    const triggerRect = new DOMRect(100, 200, 80, 32);
    const rectSpy = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: HTMLElement) {
        return this.tagName === 'BUTTON' ? triggerRect : new DOMRect(0, 0, 0, 0);
      });

    try {
      const { unmount } = render(<Example avoidCollisions={false} />);
      await user.tab();
      await screen.findByRole('tooltip');
      const wrapper = () => getContent()?.parentElement;
      // Side top: the box's bottom edge sits sideOffset above the trigger (box height is 0 here).
      await waitFor(() => expect(wrapper()?.style.transform).toMatch(/,\s*198px\)$/));
      expect(wrapper()?.style.getPropertyValue('--radix-popper-anchor-width')).toBe('80px');
      unmount();

      render(<Example sideOffset={10} avoidCollisions={false} />);
      await user.tab();
      await screen.findByRole('tooltip');
      await waitFor(() => expect(wrapper()?.style.transform).toMatch(/,\s*190px\)$/));
    } finally {
      rectSpy.mockRestore();
    }
  });

  it.each(['top-left', 'top-right', 'bottom-left', 'bottom-right'] as const)(
    'leaves the arrow position on %s to Radix, so it follows a shifted box',
    async placement => {
      const user = userEvent.setup();
      render(<Example placement={placement} avoidCollisions={false} />);

      await user.tab();
      await screen.findByRole('tooltip');

      const content = getContent()!;
      const arrowWrapper = content.querySelector('[data-slot=tooltip-arrow]')?.parentElement;
      // The corner pin is a `translate` nudge on top of Radix's inline `left`,
      // never an !important override of `left`/`right`.
      expect(arrowWrapper?.tagName).toBe('SPAN');
      expect(arrowWrapper?.style.left).not.toBe('');
      expect(content.className).not.toMatch(/\]:(left|right)-/);
    },
  );

  it('sizes icons per UX4G (14px at size s, 16px at xs) without touching the arrow', async () => {
    const icon = '[&_svg:not([data-slot=tooltip-arrow])]';
    const user = userEvent.setup();
    const { unmount } = render(
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger>Save</TooltipTrigger>
          <TooltipContent>
            <svg data-testid='icon' aria-hidden='true' />
            Saves your draft
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );

    await user.tab();
    await screen.findByRole('tooltip');
    const content = getContent()!;
    // The icon rules reach the icon but not the 12x6 arrow, which Radix measures.
    const styled = [...content.querySelectorAll('svg:not([data-slot=tooltip-arrow])')];
    expect(styled.length).toBeGreaterThan(0);
    expect(styled.every(el => el.getAttribute('data-testid') === 'icon')).toBe(true);
    expect(content.querySelector('[data-slot=tooltip-arrow]')).toHaveAttribute('width', '12');
    expect(content).toHaveClass(`${icon}:size-3.5`, `${icon}:mt-[3px]`, `${icon}:shrink-0`);
    expect(content).not.toHaveClass(`${icon}:size-4`);
    unmount();

    render(<Example size='xs' />);
    await user.tab();
    await screen.findByRole('tooltip');
    expect(getContent()).toHaveClass(`${icon}:size-4`, `${icon}:mt-0.5`, `${icon}:shrink-0`);
    expect(getContent()).not.toHaveClass(`${icon}:size-3.5`);
  });

  it('turns its animations off under prefers-reduced-motion', async () => {
    const user = userEvent.setup();
    render(<Example />);

    await user.tab();
    await screen.findByRole('tooltip');

    expect(getContent()).toHaveClass('motion-reduce:data-[state]:animate-none');
  });

  it('has no axe violations when open', async () => {
    const user = userEvent.setup();
    const { baseElement } = render(<Example />);

    await user.tab();
    await screen.findByRole('tooltip');

    // The tooltip portals to <body>, outside any landmark: `region` is a
    // page-level rule that a lone component fragment can't meet.
    expect(await axe(baseElement, { rules: { region: { enabled: false } } })).toHaveNoViolations();
  });
});
