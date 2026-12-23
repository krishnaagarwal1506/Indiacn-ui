import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  Alert,
  AlertActions,
  AlertContent,
  AlertDescription,
  AlertFooter,
  AlertLink,
  AlertProgress,
  AlertTitle,
  ToastProvider,
  useToast,
} from '@/components/ui/alert';

const TYPES = ['context', 'toast', 'system'] as const;
const STATUSES = [
  { status: 'info', role: 'status', icon: 'text-info-icon', prefix: 'Info:' },
  { status: 'success', role: 'status', icon: 'text-success-icon', prefix: 'Success:' },
  { status: 'warning', role: 'alert', icon: 'text-warning-icon', prefix: 'Warning:' },
  { status: 'error', role: 'alert', icon: 'text-error-icon', prefix: 'Error:' },
] as const;

/** The alert root rendered in the test container. */
function alertRoot() {
  return document.querySelector<HTMLElement>('[data-slot="alert"]')!;
}

describe('Alert', () => {
  it.each(TYPES.flatMap(type => STATUSES.map(s => ({ type, ...s }))))(
    'renders a $type $status alert with a status prefix and no live role',
    ({ type, status, icon, prefix }) => {
      render(
        <Alert type={type} status={status}>
          <AlertTitle>Title</AlertTitle>
          <AlertDescription>Message</AlertDescription>
        </Alert>,
      );

      const alert = alertRoot();
      expect(alert).not.toHaveAttribute('role');
      expect(alert).toHaveAttribute('data-type', type);
      expect(alert).toHaveAttribute('data-status', status);
      expect(alert.querySelector('[data-slot="alert-icon"]')).toHaveClass(icon);
      expect(alert.querySelector('[data-slot="alert-icon"] svg')).toBeInTheDocument();
      expect(within(alert).getByText('Title')).toBeInTheDocument();
      expect(within(alert).getByText(prefix)).toHaveClass('sr-only');
      expect(alert).toHaveTextContent(`${prefix} TitleMessage`);
    },
  );

  it.each(STATUSES)('live picks role $role for $status', ({ status, role }) => {
    render(<Alert status={status} live />);

    expect(screen.getByRole(role)).toBe(alertRoot());
  });

  it('forces politeness with live="polite" / "assertive", and role still wins', () => {
    const { rerender } = render(<Alert status='error' live='polite' />);
    expect(screen.getByRole('status')).toBe(alertRoot());

    rerender(<Alert status='info' live='assertive' />);
    expect(screen.getByRole('alert')).toBe(alertRoot());

    rerender(<Alert status='info' live role='log' />);
    expect(screen.getByRole('log')).toBe(alertRoot());
  });

  it('localises or hides the status prefix', () => {
    const { rerender } = render(<Alert status='error' statusLabel='त्रुटि' />);
    expect(screen.getByText('त्रुटि:')).toHaveClass('sr-only');

    rerender(<Alert status='error' statusLabel={false} />);
    expect(screen.queryByText('Error:')).toBeNull();
  });

  it('defaults to an info context card', () => {
    render(<Alert>Hello</Alert>);

    const alert = alertRoot();
    expect(alert).toHaveAttribute('data-type', 'context');
    expect(alert).toHaveAttribute('data-status', 'info');
    expect(alert).toHaveClass('rounded-md', 'bg-neutral-0', 'shadow-l3');
  });

  it('gives system alerts the soft status fill', () => {
    render(<Alert type='system' status='error' />);

    expect(alertRoot()).toHaveClass('bg-error-100', 'min-h-12');
  });

  it('applies system layouts', () => {
    const { rerender } = render(<Alert type='system' layout='center' />);
    expect(alertRoot()).toHaveClass('justify-center');

    rerender(<Alert type='system' layout='wide' />);
    expect(alertRoot()).toHaveClass('pl-[8.333333%]');

    rerender(<Alert type='system' layout='narrow' />);
    expect(alertRoot()).toHaveClass('px-[25%]');
  });

  it('hides the icon with icon={false} and accepts a custom icon', () => {
    const { rerender } = render(<Alert icon={false} />);
    expect(alertRoot().querySelector('[data-slot="alert-icon"]')).toBeNull();

    rerender(<Alert icon={<svg data-testid='custom' />} />);
    expect(screen.getByTestId('custom')).toBeInTheDocument();
  });

  it('renders actions, link, progress and footer', () => {
    render(
      <Alert>
        <AlertContent>
          <AlertTitle>Upload</AlertTitle>
        </AlertContent>
        <AlertActions>
          <AlertLink href='#retry'>Retry</AlertLink>
        </AlertActions>
        <AlertProgress value={140} />
        <AlertFooter>Footer</AlertFooter>
      </Alert>,
    );

    expect(screen.getByRole('link', { name: 'Retry' })).toHaveAttribute('href', '#retry');
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '100');
    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(screen.getByText('Footer')).toBeInTheDocument();
  });

  it('hides the progress label with label={false}', () => {
    render(
      <Alert>
        <AlertProgress value={40} label={false} />
      </Alert>,
    );

    expect(screen.queryByText('40%')).toBeNull();
  });

  it('dismisses through the close button when uncontrolled', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Alert dismissible closeLabel='Dismiss' onOpenChange={onOpenChange}>
        <AlertTitle>Saved</AlertTitle>
      </Alert>,
    );

    await user.click(screen.getByRole('button', { name: 'Dismiss' }));

    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.queryByText('Saved')).toBeNull();
  });

  it('closes with the keyboard', async () => {
    const user = userEvent.setup();
    render(<Alert dismissible>Saved</Alert>);

    await user.tab();
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(screen.queryByText('Saved')).toBeNull();
  });

  it('moves focus to the next tabbable element after dismiss', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <button type='button'>Before</button>
        <Alert dismissible>Saved</Alert>
        <button type='button'>After</button>
      </div>,
    );

    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(screen.queryByText('Saved')).toBeNull();
    await waitFor(() => expect(screen.getByRole('button', { name: 'After' })).toHaveFocus());
  });

  it('moves focus to the previous tabbable element when nothing follows', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <button type='button'>Before</button>
        <Alert dismissible>Saved</Alert>
      </div>,
    );

    await user.tab();
    await user.tab();
    await user.keyboard('{Enter}');

    await waitFor(() => expect(screen.getByRole('button', { name: 'Before' })).toHaveFocus());
  });

  it('keeps focus on the close button when a controlled parent keeps it open', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <Alert dismissible open>
          Pinned
        </Alert>
        <button type='button'>After</button>
      </div>,
    );

    await user.click(screen.getByRole('button', { name: 'Close' }));
    await new Promise(r => requestAnimationFrame(r));

    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
  });

  it('skips an element that is not rendered when moving focus after dismiss', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <Alert dismissible>Saved</Alert>
        <button type='button'>Hidden</button>
        <button type='button'>After</button>
      </div>,
    );
    // jsdom has no layout; stand in for a `display: none` button, as the browser reports it.
    const hidden = screen.getByRole('button', { name: 'Hidden' });
    hidden.checkVisibility = () => false;

    await user.click(screen.getByRole('button', { name: 'Close' }));

    await waitFor(() => expect(screen.getByRole('button', { name: 'After' })).toHaveFocus());
  });

  it('starts hidden with defaultOpen={false}', () => {
    render(<Alert defaultOpen={false}>Hidden</Alert>);

    expect(screen.queryByText('Hidden')).toBeNull();
  });

  it('follows the open prop when controlled', async () => {
    const user = userEvent.setup();

    /** Parent that owns the alert's open state. */
    function Controlled() {
      const [open, setOpen] = useState(true);
      const handleShow = () => setOpen(true);
      return (
        <>
          <button type='button' onClick={handleShow}>
            Show
          </button>
          <Alert dismissible open={open} onOpenChange={setOpen}>
            Controlled
          </Alert>
        </>
      );
    }

    render(<Controlled />);

    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByText('Controlled')).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Show' }));
    expect(screen.getByText('Controlled')).toBeInTheDocument();
  });

  it('stays open when controlled and the parent ignores onOpenChange', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Alert dismissible open onOpenChange={onOpenChange}>
        Pinned
      </Alert>,
    );

    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByText('Pinned')).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <div>
        <Alert type='system' status='warning' dismissible>
          <AlertContent>
            <AlertTitle>Maintenance</AlertTitle>
            <AlertDescription>Tonight at 10pm.</AlertDescription>
          </AlertContent>
          <AlertActions>
            <AlertLink href='#more'>Learn more</AlertLink>
          </AlertActions>
        </Alert>
        <Alert type='context' status='success' dismissible>
          <AlertTitle>Uploaded</AlertTitle>
          <AlertDescription>Your file is ready.</AlertDescription>
          <AlertProgress value={60} />
        </Alert>
      </div>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});

/** Test harness that drives useToast through buttons. */
function ToastTrigger() {
  const { toast, update, dismiss, toasts } = useToast();
  const [lastId, setLastId] = useState('');

  const handleAdd = () =>
    setLastId(toast({ title: `Toast ${toasts.length + 1}`, status: 'success' }));
  const handleAddSticky = () => setLastId(toast({ title: 'Sticky', status: 'error', duration: 0 }));
  const handleAddAction = () =>
    setLastId(
      toast({ title: 'Upload failed', status: 'error', actions: <a href='#retry'>Retry</a> }),
    );
  const handleAddProgress = () =>
    setLastId(toast({ title: 'Uploading', progress: 10, duration: 0 }));
  const handleProgress = () => update(lastId, { progress: 80 });
  const handleRename = () => update(lastId, { title: 'Uploaded', status: 'success' });
  const handleDismiss = () => dismiss(lastId);

  return (
    <div>
      <button type='button' onClick={handleAdd}>
        Add
      </button>
      <button type='button' onClick={handleAddSticky}>
        Add sticky
      </button>
      <button type='button' onClick={handleAddAction}>
        Add action
      </button>
      <button type='button' onClick={handleAddProgress}>
        Add progress
      </button>
      <button type='button' onClick={handleProgress}>
        Progress
      </button>
      <button type='button' onClick={handleRename}>
        Rename
      </button>
      <button type='button' onClick={handleDismiss}>
        Dismiss last
      </button>
      <div data-testid='count'>{toasts.length}</div>
    </div>
  );
}

/** Renders the harness inside a ToastProvider. */
function renderToasts(props: Partial<ComponentProps<typeof ToastProvider>> = {}) {
  return render(
    <ToastProvider {...props}>
      <ToastTrigger />
    </ToastProvider>,
  );
}

/** Titles of the toasts in the stack, in DOM (visual) order. */
function stackTitles() {
  return Array.from(document.querySelectorAll('[data-slot="toast-stack"] [data-slot="alert"]')).map(
    el => el.querySelector('[data-slot="alert-title"]')?.textContent,
  );
}

/** The toast stack landmark. */
function stack() {
  return screen.getByRole('region', { name: 'Notifications' });
}

/** Clicks a harness button without user-event, for fake-timer tests. */
function press(name: string) {
  act(() => screen.getByRole('button', { name }).click());
}

describe('ToastProvider and useToast', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('renders the landmark and both live regions before any toast', () => {
    renderToasts();

    const region = stack();
    expect(region).toHaveAttribute('aria-keyshortcuts', 'F8');
    expect(region).toHaveAttribute('data-position', 'top-right');
    expect(region.querySelectorAll('[data-slot="toast"]')).toHaveLength(0);

    const polite = screen.getByRole('status');
    const assertive = screen.getByRole('alert');
    expect(polite).toHaveAttribute('aria-live', 'polite');
    expect(assertive).toHaveAttribute('aria-live', 'assertive');
    expect(polite).toBeEmptyDOMElement();
    expect(assertive).toBeEmptyDOMElement();
    // The live regions are outside the stack, so the landmark does not read toasts twice.
    expect(region).not.toContainElement(polite);
  });

  it('announces success politely and errors assertively, with the status first', async () => {
    const user = userEvent.setup();
    renderToasts();

    await user.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByRole('status')).toHaveTextContent('Success: Toast 1');
    expect(screen.getByRole('alert')).toBeEmptyDOMElement();

    await user.click(screen.getByRole('button', { name: 'Add sticky' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Error: Sticky');

    // The cards themselves are not live regions.
    const cards = stack().querySelectorAll('[data-slot="alert"]');
    cards.forEach(card => expect(card).not.toHaveAttribute('role'));
  });

  it('clears announcements after a second', () => {
    vi.useFakeTimers();
    renderToasts();

    press('Add');
    expect(screen.getByRole('status')).toHaveTextContent('Success: Toast 1');

    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('adds new toasts below the others at the top, as 3.4 does', async () => {
    const user = userEvent.setup();
    renderToasts();

    await user.click(screen.getByRole('button', { name: 'Add' }));
    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(stackTitles()).toEqual(['Toast 1', 'Toast 2']);
    expect(screen.getByTestId('count')).toHaveTextContent('2');
    expect(stack().querySelector('[data-slot="alert"]')).toHaveAttribute('data-type', 'toast');
  });

  it('adds new toasts above the others at the bottom', async () => {
    const user = userEvent.setup();
    renderToasts({ position: 'bottom-left' });

    await user.click(screen.getByRole('button', { name: 'Add' }));
    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(stackTitles()).toEqual(['Toast 2', 'Toast 1']);
  });

  it.each([
    ['top-left', ['top-6', 'left-6'], 'slide-in-from-left-full'],
    ['top-right', ['top-6', 'right-6'], 'slide-in-from-right-full'],
    ['bottom-left', ['bottom-6', 'left-6'], 'slide-in-from-left-full'],
    ['bottom-right', ['bottom-6', 'right-6'], 'slide-in-from-right-full'],
  ] as const)('places the stack at %s and slides in from its side', async (position, at, slide) => {
    const user = userEvent.setup();
    renderToasts({ position });

    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(stack()).toHaveClass(...at);
    expect(stack().querySelector('[data-slot="toast"]')).toHaveClass(
      `motion-safe:${slide}`,
      'motion-safe:animate-in',
    );
  });

  it('auto-dismisses after 5000ms by default', () => {
    vi.useFakeTimers();
    renderToasts();

    press('Add');
    expect(stackTitles()).toEqual(['Toast 1']);

    act(() => vi.advanceTimersByTime(4999));
    expect(stackTitles()).toEqual(['Toast 1']);

    act(() => vi.advanceTimersByTime(1));
    expect(stackTitles()).toEqual([]);
  });

  it('uses the provider duration', () => {
    vi.useFakeTimers();
    renderToasts({ duration: 2000 });

    press('Add');
    act(() => vi.advanceTimersByTime(2000));

    expect(stackTitles()).toEqual([]);
  });

  it('keeps a toast open with duration 0', () => {
    vi.useFakeTimers();
    renderToasts();

    press('Add sticky');
    act(() => vi.advanceTimersByTime(60000));

    expect(stackTitles()).toEqual(['Sticky']);
  });

  it('does not auto-dismiss a toast with actions', () => {
    vi.useFakeTimers();
    renderToasts();

    press('Add action');
    act(() => vi.advanceTimersByTime(60000));

    expect(stackTitles()).toEqual(['Upload failed']);
  });

  it('pauses while hovered and resumes with the time left', () => {
    vi.useFakeTimers();
    renderToasts();

    press('Add');
    act(() => vi.advanceTimersByTime(3000));
    const toast = stack().querySelector('[data-slot="toast"]')!;
    fireEvent.pointerEnter(toast);
    act(() => vi.advanceTimersByTime(10000));
    expect(stackTitles()).toEqual(['Toast 1']);

    fireEvent.pointerLeave(toast);
    act(() => vi.advanceTimersByTime(1999));
    expect(stackTitles()).toEqual(['Toast 1']);
    act(() => vi.advanceTimersByTime(1));
    expect(stackTitles()).toEqual([]);
  });

  it('pauses while focus is inside the stack', () => {
    vi.useFakeTimers();
    renderToasts();

    press('Add');
    act(() => screen.getByRole('button', { name: 'Close' }).focus());
    act(() => vi.advanceTimersByTime(10000));
    expect(stackTitles()).toEqual(['Toast 1']);

    act(() => screen.getByRole('button', { name: 'Add' }).focus());
    act(() => vi.advanceTimersByTime(5000));
    expect(stackTitles()).toEqual([]);
  });

  it('focuses the stack with F8 and dismisses the focused toast with Escape', async () => {
    const user = userEvent.setup();
    renderToasts();

    await user.click(screen.getByRole('button', { name: 'Add sticky' }));
    await user.keyboard('{F8}');
    expect(stack()).toHaveFocus();

    await user.tab();
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
    await user.keyboard('{Escape}');

    expect(stackTitles()).toEqual([]);
    // Focus goes back to where it was before F8.
    expect(screen.getByRole('button', { name: 'Add sticky' })).toHaveFocus();
  });

  it('ignores F8 while the stack is empty', async () => {
    const user = userEvent.setup();
    renderToasts();

    await user.click(screen.getByRole('button', { name: 'Add' }));
    await user.click(screen.getByRole('button', { name: 'Dismiss last' }));
    await user.keyboard('{F8}');

    expect(stack()).not.toHaveFocus();
  });

  it('moves focus to the next toast when the focused toast closes', async () => {
    const user = userEvent.setup();
    renderToasts();

    await user.click(screen.getByRole('button', { name: 'Add sticky' }));
    await user.click(screen.getByRole('button', { name: 'Add action' }));
    const [firstClose] = screen.getAllByRole('button', { name: 'Close' });
    await user.click(firstClose);

    expect(stackTitles()).toEqual(['Upload failed']);
    // The next toast's first focusable element: its Retry action.
    expect(screen.getByRole('link', { name: 'Retry' })).toHaveFocus();

    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(stackTitles()).toEqual([]);
    expect(screen.getByRole('button', { name: 'Add action' })).toHaveFocus();
  });

  it('moves focus out of a toast dismissed by id', async () => {
    const user = userEvent.setup();
    renderToasts();

    await user.click(screen.getByRole('button', { name: 'Add sticky' }));
    await user.keyboard('{F8}');
    await user.tab();
    act(() => screen.getByRole('button', { name: 'Dismiss last' }).click());

    expect(stackTitles()).toEqual([]);
    expect(document.body).not.toHaveFocus();
  });

  it('updates a toast created in the same tick', async () => {
    const user = userEvent.setup();
    function SameTick() {
      const { toast, update } = useToast();
      const handleClick = () => {
        const id = toast({ title: 'Saving', duration: 0 });
        update(id, { title: 'Saved', status: 'success' });
      };
      return (
        <button type='button' onClick={handleClick}>
          Save
        </button>
      );
    }
    render(
      <ToastProvider>
        <SameTick />
      </ToastProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(stackTitles()).toEqual(['Saved']);
    expect(screen.getByRole('status')).toHaveTextContent('Success: Saved');
  });

  it('dismisses by id', async () => {
    const user = userEvent.setup();
    renderToasts();

    await user.click(screen.getByRole('button', { name: 'Add' }));
    await user.click(screen.getByRole('button', { name: 'Add sticky' }));
    await user.click(screen.getByRole('button', { name: 'Dismiss last' }));

    expect(stackTitles()).toEqual(['Toast 1']);
  });

  it('updates a toast in place and announces only real changes', async () => {
    const user = userEvent.setup();
    renderToasts();

    await user.click(screen.getByRole('button', { name: 'Add progress' }));
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '10');
    const polite = screen.getByRole('status');
    expect(polite.children).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: 'Progress' }));
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '80');
    expect(polite.children).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: 'Rename' }));
    expect(stackTitles()).toEqual(['Uploaded']);
    expect(polite.children).toHaveLength(2);
    expect(polite).toHaveTextContent('Success: Uploaded');
  });

  it('clears timers on dismiss and unmount', () => {
    vi.useFakeTimers();
    const { unmount } = renderToasts();

    press('Add');
    press('Dismiss last');
    act(() => vi.advanceTimersByTime(1000));
    expect(vi.getTimerCount()).toBe(0);

    press('Add');
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('gives each toast a unique id', async () => {
    const user = userEvent.setup();
    renderToasts();

    await user.click(screen.getByRole('button', { name: 'Add' }));
    await user.click(screen.getByRole('button', { name: 'Add' }));

    const ids = Array.from(document.querySelectorAll<HTMLElement>('[data-slot="toast"]')).map(
      el => el.dataset.toastId,
    );
    expect(new Set(ids).size).toBe(2);
  });

  it('warns in development when used without a provider', async () => {
    const user = userEvent.setup();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(<ToastTrigger />);

    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(warn).toHaveBeenCalledWith(expect.stringContaining('outside a <ToastProvider>'));
  });

  it('has no axe violations with toasts open', async () => {
    const user = userEvent.setup();
    const { container } = renderToasts();

    await user.click(screen.getByRole('button', { name: 'Add' }));
    await user.click(screen.getByRole('button', { name: 'Add action' }));

    expect(await axe(container)).toHaveNoViolations();
  });
});
