import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';

const SIDES = ['left', 'right', 'top', 'bottom'] as const;

/** Renders a full drawer (title, description, body link, footer close) for the tests below. */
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
          <DrawerDescription>Review the information before you continue.</DrawerDescription>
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

    await user.click(screen.getByRole('button', { name: 'Close drawer' }));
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
    const close = screen.getByRole('button', { name: 'Close drawer' });
    expect(close).toHaveAttribute('type', 'button');
    expect(close.querySelector('svg')).toHaveAttribute('aria-hidden');
  });

  it('uses DrawerDescription as the dialog description', () => {
    renderDrawer({ defaultOpen: true });
    expect(screen.getByRole('dialog')).toHaveAccessibleDescription(
      'Review the information before you continue.',
    );
  });

  it('defaults to the right side and opens on the side it is given', () => {
    const { unmount } = renderDrawer({ defaultOpen: true });
    expect(screen.getByRole('dialog')).toHaveClass('right-0');
    unmount();

    for (const side of SIDES) {
      const view = renderDrawer({ side, defaultOpen: true });
      expect(screen.getByRole('dialog')).toHaveClass(`${side}-0`);
      view.unmount();
    }
  });

  it.each(['left', 'right'] as const)(
    'leaves the UX4G 50px backdrop strip on phones for the %s side',
    side => {
      renderDrawer({ side, defaultOpen: true });
      // jsdom has no media queries; the class is the 3.4 max-width:767px rule.
      expect(screen.getByRole('dialog')).toHaveClass('max-md:max-w-[calc(100vw-3.125rem)]');
    },
  );

  it('turns the slide and fade off under prefers-reduced-motion', () => {
    renderDrawer({ defaultOpen: true });
    expect(screen.getByRole('dialog')).toHaveClass('motion-reduce:data-[state]:animate-none');
    expect(document.querySelector('.bg-black\\/50')).toHaveClass(
      'motion-reduce:data-[state]:animate-none',
      'duration-300',
    );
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

  describe('header close button', () => {
    it('takes a custom accessible name', () => {
      render(
        <Drawer defaultOpen>
          <DrawerContent aria-describedby={undefined}>
            <DrawerHeader closeLabel='Close filters'>
              <DrawerTitle>Filters</DrawerTitle>
            </DrawerHeader>
          </DrawerContent>
        </Drawer>,
      );
      expect(screen.getByRole('button', { name: 'Close filters' })).toBeInTheDocument();
    });

    it('can be hidden with showClose={false}, leaving Escape to close', async () => {
      const user = userEvent.setup();
      render(
        <Drawer defaultOpen>
          <DrawerContent aria-describedby={undefined}>
            <DrawerHeader showClose={false}>
              <DrawerTitle>Filters</DrawerTitle>
            </DrawerHeader>
          </DrawerContent>
        </Drawer>,
      );
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
      await user.keyboard('{Escape}');
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });
  });

  describe('description warning', () => {
    afterEach(() => vi.restoreAllMocks());

    it('does not warn when aria-describedby={undefined} opts out of a description', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      render(
        <Drawer defaultOpen>
          <DrawerContent aria-describedby={undefined}>
            <DrawerHeader>
              <DrawerTitle>No description</DrawerTitle>
            </DrawerHeader>
          </DrawerContent>
        </Drawer>,
      );
      expect(screen.getByRole('dialog')).not.toHaveAttribute('aria-describedby');
      expect(warn).not.toHaveBeenCalledWith(expect.stringContaining('Description'));
    });

    it('warns (Radix) when a description is neither given nor opted out of', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      render(
        <Drawer defaultOpen>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>No description</DrawerTitle>
            </DrawerHeader>
          </DrawerContent>
        </Drawer>,
      );
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('Description'));
    });
  });

  describe('modal={false}', () => {
    /** A non-modal drawer next to page content the user should still be able to use. */
    function renderNonModal(onPageClick = vi.fn()) {
      render(
        <>
          <button type='button' onClick={onPageClick}>
            Page button
          </button>
          <Drawer modal={false} defaultOpen>
            <DrawerContent aria-describedby={undefined}>
              <DrawerHeader>
                <DrawerTitle>Filters</DrawerTitle>
              </DrawerHeader>
            </DrawerContent>
          </Drawer>
        </>,
      );
      return onPageClick;
    }

    it('renders no backdrop and does not lock body scroll', () => {
      renderNonModal();
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(document.querySelector('.bg-black\\/50')).not.toBeInTheDocument();
      expect(document.body).not.toHaveAttribute('data-scroll-locked');
      expect(document.body.style.pointerEvents).not.toBe('none');
    });

    it('keeps the page clickable and reachable, and stays open when the page is used', async () => {
      const user = userEvent.setup();
      const onPageClick = renderNonModal();

      const pageButton = screen.getByRole('button', { name: 'Page button' });
      expect(pageButton).not.toHaveAttribute('aria-hidden');
      await user.click(pageButton);
      expect(onPageClick).toHaveBeenCalledTimes(1);
      expect(pageButton).toHaveFocus();
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('still closes on Escape', async () => {
      const user = userEvent.setup();
      renderNonModal();
      await user.keyboard('{Escape}');
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });

    /** A closed non-modal drawer with a trigger, next to a page field. */
    function renderNonModalWithTrigger() {
      render(
        <>
          <input aria-label='Search' />
          <Drawer modal={false}>
            <DrawerTrigger>Open filters</DrawerTrigger>
            <DrawerContent aria-describedby={undefined}>
              <DrawerHeader>
                <DrawerTitle>Filters</DrawerTitle>
              </DrawerHeader>
            </DrawerContent>
          </Drawer>
        </>,
      );
      return {
        trigger: screen.getByRole('button', { name: 'Open filters' }),
        field: screen.getByRole('textbox', { name: 'Search' }),
      };
    }

    it('leaves focus on the page when it closes while the user is working there', async () => {
      const user = userEvent.setup();
      const { trigger, field } = renderNonModalWithTrigger();

      await user.click(trigger);
      await user.click(field);
      await user.keyboard('abc{Escape}');
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      // Radix restores focus on a timer after unmount; let it run.
      await new Promise(resolve => setTimeout(resolve, 0));

      expect(field).toHaveFocus();
      expect(field).toHaveValue('abc');
    });

    it('returns focus to the trigger when closed from inside the drawer', async () => {
      const user = userEvent.setup();
      const { trigger } = renderNonModalWithTrigger();

      await user.click(trigger);
      await user.click(screen.getByRole('button', { name: 'Close drawer' }));
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      await waitFor(() => expect(trigger).toHaveFocus());
    });

    it('is modal by default: the page is hidden from assistive tech and the body is locked', () => {
      render(
        <>
          <button type='button'>Page button</button>
          <Drawer defaultOpen>
            <DrawerContent aria-describedby={undefined}>
              <DrawerHeader>
                <DrawerTitle>Filters</DrawerTitle>
              </DrawerHeader>
            </DrawerContent>
          </Drawer>
        </>,
      );
      expect(screen.queryByRole('button', { name: 'Page button' })).not.toBeInTheDocument();
      expect(document.body.style.pointerEvents).toBe('none');
    });
  });

  it('has no axe violations as a non-modal drawer', async () => {
    render(
      <Drawer modal={false} defaultOpen>
        <DrawerContent aria-describedby={undefined}>
          <DrawerHeader>
            <DrawerTitle>Filters</DrawerTitle>
          </DrawerHeader>
        </DrawerContent>
      </Drawer>,
    );
    expect(await axe(document.body)).toHaveNoViolations();
  });
});
