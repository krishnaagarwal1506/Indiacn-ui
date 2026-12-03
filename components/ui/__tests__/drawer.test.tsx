import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerSubtitle,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';

const SIDES = ['left', 'right', 'top', 'bottom'] as const;

/** Renders a full drawer (title, subtitle, body link, footer close) for the tests below. */
function renderDrawer({
  side,
  defaultOpen,
}: { side?: (typeof SIDES)[number]; defaultOpen?: boolean } = {}) {
  return render(
    <Drawer defaultOpen={defaultOpen}>
      <DrawerTrigger>Open drawer</DrawerTrigger>
      <DrawerContent side={side}>
        <DrawerHeader>
          <DrawerTitle>Application details</DrawerTitle>
          <DrawerSubtitle>Review the information before you continue.</DrawerSubtitle>
        </DrawerHeader>
        <DrawerBody>
          <a href='#first'>First link</a>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose>Cancel</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>,
  );
}

describe('Drawer', () => {
  it('opens from the trigger and closes from the header close button', async () => {
    const user = userEvent.setup();
    renderDrawer();

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Open drawer' }));
    expect(screen.getByRole('dialog', { name: 'Application details' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('closes from a DrawerClose in the footer', async () => {
    const user = userEvent.setup();
    renderDrawer({ defaultOpen: true });

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('closes on Escape, traps focus and returns focus to the trigger', async () => {
    const user = userEvent.setup();
    renderDrawer();

    const trigger = screen.getByRole('button', { name: 'Open drawer' });
    trigger.focus();
    await user.keyboard('{Enter}');

    const dialog = screen.getByRole('dialog');
    expect(dialog).toContainElement(document.activeElement as HTMLElement);

    for (let i = 0; i < 5; i += 1) {
      await user.tab();
      expect(dialog).toContainElement(document.activeElement as HTMLElement);
    }
    await user.tab({ shift: true });
    expect(dialog).toContainElement(document.activeElement as HTMLElement);

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it('gives the header close button an accessible name', () => {
    renderDrawer({ defaultOpen: true });
    const close = screen.getByRole('button', { name: 'Close' });
    expect(close).toHaveAttribute('type', 'button');
    expect(close.querySelector('svg')).toHaveAttribute('aria-hidden');
  });

  it('uses the subtitle as the dialog description', () => {
    renderDrawer({ defaultOpen: true });
    expect(screen.getByRole('dialog')).toHaveAccessibleDescription(
      'Review the information before you continue.',
    );
  });

  it('defaults to the right side', () => {
    renderDrawer({ defaultOpen: true });
    expect(screen.getByRole('dialog')).toHaveClass('right-0', 'max-w-[31.25rem]');
  });

  it.each([
    ['left', ['left-0', 'inset-y-0', 'h-full', 'data-[state=open]:slide-in-from-left']],
    ['right', ['right-0', 'inset-y-0', 'h-full', 'data-[state=open]:slide-in-from-right']],
    ['top', ['top-0', 'inset-x-0', 'w-full', 'data-[state=open]:slide-in-from-top']],
    ['bottom', ['bottom-0', 'inset-x-0', 'w-full', 'data-[state=open]:slide-in-from-bottom']],
  ] as const)('positions the %s side', (side, classes) => {
    renderDrawer({ side, defaultOpen: true });
    expect(screen.getByRole('dialog')).toHaveClass(...classes);
  });

  it('renders a title icon as decorative', () => {
    render(
      <Drawer defaultOpen>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle icon={<svg data-testid='icon' />}>With icon</DrawerTitle>
          </DrawerHeader>
        </DrawerContent>
      </Drawer>,
    );
    expect(screen.getByRole('dialog', { name: 'With icon' })).toBeInTheDocument();
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it.each(SIDES)('has no axe violations when open on the %s side', async side => {
    renderDrawer({ side, defaultOpen: true });
    expect(await axe(document.body)).toHaveNoViolations();
  });
});
