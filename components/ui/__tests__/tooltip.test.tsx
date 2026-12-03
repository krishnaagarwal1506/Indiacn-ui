import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it } from 'vitest';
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

  it.each(Object.entries(TOOLTIP_PLACEMENTS))(
    'maps placement %s onto Radix side and align',
    async (placement, { side, align }) => {
      const user = userEvent.setup();
      render(
        <Example
          placement={placement as keyof typeof TOOLTIP_PLACEMENTS}
          avoidCollisions={false}
        />,
      );

      await user.tab();
      await screen.findByRole('tooltip');

      expect(getContent()).toHaveAttribute('data-side', side);
      expect(getContent()).toHaveAttribute('data-align', align);
    },
  );

  it('covers all eight UX4G placements', () => {
    expect(Object.keys(TOOLTIP_PLACEMENTS)).toEqual([
      'top-left',
      'top-center',
      'top-right',
      'bottom-left',
      'bottom-center',
      'bottom-right',
      'left-center',
      'right-center',
    ]);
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
