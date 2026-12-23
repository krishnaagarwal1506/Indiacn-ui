import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  Modal,
  ModalBody,
  ModalBodyTitle,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalImage,
  ModalSubHeading,
  ModalTitle,
  ModalTrigger,
} from '@/components/ui/modal';

type TContentProps = Parameters<typeof ModalContent>[0];

/** Renders a full modal (title, description, body link, footer close) for the tests below. */
function renderModal({
  defaultOpen,
  ...contentProps
}: Omit<TContentProps, 'children'> & { defaultOpen?: boolean } = {}) {
  return render(
    <Modal defaultOpen={defaultOpen}>
      <ModalTrigger>Open modal</ModalTrigger>
      <ModalContent {...contentProps}>
        <ModalHeader>
          <ModalTitle>Application details</ModalTitle>
          <ModalDescription>Review the information before you continue.</ModalDescription>
        </ModalHeader>
        <ModalBody>
          <ModalBodyTitle>Subtitle</ModalBodyTitle>
          <a href='#first'>First link</a>
        </ModalBody>
        <ModalFooter>
          <ModalClose>Cancel</ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>,
  );
}

/** The backdrop is the dialog's previous sibling in the portal. */
function getOverlay() {
  return screen.getByRole('dialog').previousElementSibling as HTMLElement;
}

describe('Modal', () => {
  it('opens from the trigger and closes from the header close button', async () => {
    const user = userEvent.setup();
    renderModal();

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Open modal' }));
    expect(screen.getByRole('dialog', { name: 'Application details' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Close dialog' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('closes from a ModalClose in the footer', async () => {
    const user = userEvent.setup();
    renderModal({ defaultOpen: true });
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('closes on Escape, traps focus and returns focus to the trigger', async () => {
    const user = userEvent.setup();
    renderModal();

    const trigger = screen.getByRole('button', { name: 'Open modal' });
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

  it('supports controlled open state', async () => {
    const user = userEvent.setup();
    const changes: boolean[] = [];
    const handleOpenChange = (open: boolean) => changes.push(open);
    render(
      <Modal open onOpenChange={handleOpenChange}>
        <ModalContent aria-describedby={undefined}>
          <ModalHeader>
            <ModalTitle>Controlled</ModalTitle>
          </ModalHeader>
        </ModalContent>
      </Modal>,
    );
    await user.keyboard('{Escape}');
    expect(changes).toEqual([false]);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('gives the header close button an accessible name', () => {
    renderModal({ defaultOpen: true });
    const close = screen.getByRole('button', { name: 'Close dialog' });
    expect(close).toHaveAttribute('type', 'button');
    expect(close).toHaveClass('size-6', 'opacity-50');
    expect(close.querySelector('svg')).toHaveAttribute('aria-hidden');
    // Forced colours keep a focus outline: outline-hidden, never outline-none.
    expect(close).toHaveClass('focus-visible:shadow-focus-ring', 'focus-visible:outline-hidden');
    expect(close).not.toHaveClass('focus-visible:outline-none');
  });

  it('renames the header close button with closeLabel', async () => {
    const user = userEvent.setup();
    render(
      <Modal defaultOpen>
        <ModalContent aria-describedby={undefined}>
          <ModalHeader closeLabel='Close feedback form'>
            <ModalTitle>Feedback</ModalTitle>
          </ModalHeader>
        </ModalContent>
      </Modal>,
    );
    await user.click(screen.getByRole('button', { name: 'Close feedback form' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('hides the header close button with showClose={false} and still closes on Escape', async () => {
    const user = userEvent.setup();
    render(
      <Modal defaultOpen>
        <ModalContent aria-describedby={undefined}>
          <ModalHeader showClose={false}>
            <ModalTitle>No close button</ModalTitle>
          </ModalHeader>
        </ModalContent>
      </Modal>,
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('turns the slide and the backdrop fade off under prefers-reduced-motion', () => {
    renderModal({ defaultOpen: true });
    expect(screen.getByRole('dialog')).toHaveClass('motion-reduce:data-[state]:animate-none');
    expect(getOverlay()).toHaveClass('motion-reduce:data-[state]:animate-none', 'duration-300');
    expect(screen.getByRole('button', { name: 'Close dialog' })).toHaveClass(
      'motion-reduce:transition-none',
    );
  });

  it('caps the box at the viewport and lets the body scroll, with no scrollable prop', () => {
    renderModal({ defaultOpen: true });
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveClass('max-h-[calc(100dvh-3.5rem)]', 'flex', 'flex-col');
    expect(dialog).toHaveClass('focus-visible:outline-hidden');
    const body = screen.getByRole('link', { name: 'First link' }).parentElement;
    expect(body).toHaveClass('min-h-0', 'flex-1', 'overflow-y-auto');
  });

  it('keeps the deprecated scrollable props out of the DOM', () => {
    render(
      <Modal defaultOpen>
        <ModalContent scrollable aria-describedby={undefined}>
          <ModalHeader>
            <ModalTitle>Deprecated</ModalTitle>
          </ModalHeader>
          <ModalBody scrollable data-testid='body'>
            Text
          </ModalBody>
        </ModalContent>
      </Modal>,
    );
    expect(screen.getByRole('dialog')).not.toHaveAttribute('scrollable');
    expect(screen.getByTestId('body')).not.toHaveAttribute('scrollable');
  });

  describe('description warning', () => {
    afterEach(() => vi.restoreAllMocks());

    it('does not warn when aria-describedby={undefined} opts out of a description', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      render(
        <Modal defaultOpen>
          <ModalContent aria-describedby={undefined}>
            <ModalHeader>
              <ModalTitle>No description</ModalTitle>
            </ModalHeader>
          </ModalContent>
        </Modal>,
      );
      expect(screen.getByRole('dialog')).not.toHaveAttribute('aria-describedby');
      expect(warn).not.toHaveBeenCalledWith(expect.stringContaining('Description'));
    });

    it('warns (Radix) when a description is neither given nor opted out of', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      render(
        <Modal defaultOpen>
          <ModalContent>
            <ModalHeader>
              <ModalTitle>No description</ModalTitle>
            </ModalHeader>
          </ModalContent>
        </Modal>,
      );
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('Description'));
    });
  });

  it('wires the title and description as the accessible name and description', () => {
    renderModal({ defaultOpen: true });
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAccessibleName('Application details');
    expect(dialog).toHaveAccessibleDescription('Review the information before you continue.');
    expect(screen.getByRole('heading', { name: 'Subtitle' })).toBeInTheDocument();
  });

  it('defaults to size m and the 50% backdrop', () => {
    renderModal({ defaultOpen: true });
    expect(screen.getByRole('dialog')).toHaveClass('w-[31.25rem]', 'max-w-[90%]');
    expect(getOverlay()).toHaveClass('bg-[#00000080]');
  });

  it.each([
    ['s', 'w-[22.5rem]'],
    ['m', 'w-[31.25rem]'],
    ['l', 'w-[50rem]'],
  ] as const)('applies size %s', (size, cls) => {
    renderModal({ defaultOpen: true, size });
    expect(screen.getByRole('dialog')).toHaveClass(cls, 'max-w-[90%]');
  });

  it.each([
    ['25', 'bg-[#00000040]'],
    ['50', 'bg-[#00000080]'],
    ['75', 'bg-[#000000bf]'],
    ['blur', 'backdrop-blur-[8px]'],
  ] as const)('applies the %s backdrop', (backdrop, cls) => {
    renderModal({ defaultOpen: true, backdrop });
    expect(getOverlay()).toHaveClass('fixed', 'inset-0', cls);
  });

  it('keeps a consumer className winning over the size width', () => {
    renderModal({ defaultOpen: true, className: 'w-[560px]' });
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveClass('w-[560px]');
    expect(dialog).not.toHaveClass('w-[31.25rem]');
  });

  it('marks the centred variant', () => {
    renderModal({ defaultOpen: true, centered: true });
    expect(screen.getByRole('dialog')).toHaveAttribute('data-centered');
  });

  it('gives the danger variant the error border and status', () => {
    renderModal({ defaultOpen: true, status: 'error' });
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('data-status', 'error');
    // border-error-border is UX4G's border-color-error-default: red-300, red-700 in dark.
    expect(dialog).toHaveClass('border-error-border');
    expect(dialog).not.toHaveClass('border-neutral-200');
  });

  it('renders a title icon as decorative', () => {
    render(
      <Modal defaultOpen>
        <ModalContent aria-describedby={undefined}>
          <ModalHeader>
            <ModalTitle icon={<svg data-testid='icon' />}>With icon</ModalTitle>
          </ModalHeader>
        </ModalContent>
      </Modal>,
    );
    expect(screen.getByRole('dialog', { name: 'With icon' })).toBeInTheDocument();
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('renders the header action before the close button', () => {
    render(
      <Modal defaultOpen>
        <ModalContent aria-describedby={undefined}>
          <ModalHeader action={<ModalSubHeading>Action</ModalSubHeading>}>
            <ModalTitle>With action</ModalTitle>
          </ModalHeader>
        </ModalContent>
      </Modal>,
    );
    const action = screen.getByText('Action');
    const close = screen.getByRole('button', { name: 'Close dialog' });
    expect(action.nextElementSibling).toBe(close);
  });

  it('gives the header image its alt text and its own close button', async () => {
    const user = userEvent.setup();
    render(
      <Modal defaultOpen>
        <ModalContent aria-describedby={undefined}>
          <ModalImage src='/hero.svg' alt='Citizens at a service centre' />
          <ModalHeader>
            <ModalTitle>Image header</ModalTitle>
          </ModalHeader>
        </ModalContent>
      </Modal>,
    );
    expect(screen.getByRole('img', { name: 'Citizens at a service centre' })).toHaveClass('h-60');

    const closes = screen.getAllByRole('button', { name: 'Close dialog' });
    expect(closes).toHaveLength(2);
    // The image's tonal close comes first; the header's is hidden by CSS.
    expect(closes[0]).toHaveClass('rounded-full', 'size-6');
    await user.click(closes[0]);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('renames the header image close button with closeLabel', () => {
    render(
      <Modal defaultOpen>
        <ModalContent aria-describedby={undefined}>
          <ModalImage src='/hero.svg' closeLabel='Close announcement' />
          <ModalHeader closeLabel='Close announcement'>
            <ModalTitle>Announcement</ModalTitle>
          </ModalHeader>
        </ModalContent>
      </Modal>,
    );
    expect(screen.getAllByRole('button', { name: 'Close announcement' })[0]).toHaveClass(
      'rounded-full',
    );
  });

  it('tints a danger title icon with the status icon token', () => {
    render(
      <Modal defaultOpen>
        <ModalContent status='error' aria-describedby={undefined}>
          <ModalHeader>
            <ModalTitle icon={<svg data-testid='icon' />}>Delete?</ModalTitle>
          </ModalHeader>
        </ModalContent>
      </Modal>,
    );
    // text-error-icon is UX4G's icon-status-error: red-600 in light and dark.
    expect(screen.getByTestId('icon').parentElement).toHaveClass(
      'group-data-[status=error]/modal:text-error-icon',
    );
  });

  it('treats a header image without alt as decorative', () => {
    render(
      <Modal defaultOpen>
        <ModalContent aria-describedby={undefined}>
          <ModalImage src='/hero.svg' />
          <ModalHeader>
            <ModalTitle>Decorative image</ModalTitle>
          </ModalHeader>
        </ModalContent>
      </Modal>,
    );
    expect(screen.getByRole('dialog').querySelector('img')).toHaveAttribute('alt', '');
  });

  it.each([
    ['default', {}],
    ['centred', { centered: true }],
    ['danger', { status: 'error' as const }],
  ])('has no axe violations when open (%s)', async (_, props) => {
    renderModal({ defaultOpen: true, ...props });
    expect(await axe(document.body)).toHaveNoViolations();
  });
});
