import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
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
  { status: 'info', role: 'status', icon: 'text-info-600' },
  { status: 'success', role: 'status', icon: 'text-success-600' },
  { status: 'warning', role: 'alert', icon: 'text-warning-600' },
  { status: 'error', role: 'alert', icon: 'text-error-600' },
] as const;

describe('Alert', () => {
  it.each(TYPES.flatMap(type => STATUSES.map(s => ({ type, ...s }))))(
    'renders a $type $status alert with role $role',
    ({ type, status, role, icon }) => {
      render(
        <Alert type={type} status={status}>
          <AlertTitle>Title</AlertTitle>
          <AlertDescription>Message</AlertDescription>
        </Alert>,
      );

      const alert = screen.getByRole(role);
      expect(alert).toHaveAttribute('data-type', type);
      expect(alert).toHaveAttribute('data-status', status);
      expect(alert).toHaveClass(icon);
      expect(alert.querySelector('[data-slot="alert-icon"] svg')).toBeInTheDocument();
      expect(within(alert).getByText('Title')).toBeInTheDocument();
    },
  );

  it('defaults to an info context card', () => {
    render(<Alert>Hello</Alert>);

    const alert = screen.getByRole('status');
    expect(alert).toHaveAttribute('data-type', 'context');
    expect(alert).toHaveAttribute('data-status', 'info');
    expect(alert).toHaveClass('rounded-md', 'bg-neutral-0');
  });

  it('gives system alerts the soft status fill', () => {
    render(<Alert type='system' status='error' />);

    expect(screen.getByRole('alert')).toHaveClass('bg-error-100', 'min-h-12');
  });

  it('applies system layouts', () => {
    const { rerender } = render(<Alert type='system' layout='center' />);
    expect(screen.getByRole('status')).toHaveClass('justify-center');

    rerender(<Alert type='system' layout='wide' />);
    expect(screen.getByRole('status')).toHaveClass('pl-[8.333333%]');

    rerender(<Alert type='system' layout='narrow' />);
    expect(screen.getByRole('status')).toHaveClass('px-[25%]');
  });

  it('hides the icon with icon={false} and accepts a custom icon', () => {
    const { rerender } = render(<Alert icon={false} />);
    expect(screen.getByRole('status').querySelector('[data-slot="alert-icon"]')).toBeNull();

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
  const { toast, dismiss, toasts } = useToast();
  const [lastId, setLastId] = useState('');

  const handleAdd = () =>
    setLastId(toast({ title: `Toast ${toasts.length + 1}`, status: 'success' }));
  const handleAddSticky = () => setLastId(toast({ title: 'Sticky', status: 'error', duration: 0 }));
  const handleDismiss = () => dismiss(lastId);

  return (
    <div>
      <button type='button' onClick={handleAdd}>
        Add
      </button>
      <button type='button' onClick={handleAddSticky}>
        Add sticky
      </button>
      <button type='button' onClick={handleDismiss}>
        Dismiss last
      </button>
      <output data-testid='count'>{toasts.length}</output>
    </div>
  );
}

/** Renders the harness inside a ToastProvider. */
function renderToasts() {
  return render(
    <ToastProvider>
      <ToastTrigger />
    </ToastProvider>,
  );
}

/** Titles of the toasts in the stack, top to bottom. */
function stackTitles() {
  return Array.from(document.querySelectorAll('[data-slot="toast-stack"] [data-slot="alert"]')).map(
    el => el.querySelector('[data-slot="alert-title"]')?.textContent,
  );
}

describe('ToastProvider and useToast', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('adds toasts with the newest on top', async () => {
    const user = userEvent.setup();
    renderToasts();

    await user.click(screen.getByRole('button', { name: 'Add' }));
    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(stackTitles()).toEqual(['Toast 2', 'Toast 1']);
    expect(screen.getByTestId('count')).toHaveTextContent('2');
    const first = document.querySelector('[data-slot="toast-stack"] [data-slot="alert"]');
    expect(first).toHaveAttribute('data-type', 'toast');
    expect(first).toHaveAttribute('role', 'status');
  });

  it('auto-dismisses after 5000ms by default', () => {
    vi.useFakeTimers();
    renderToasts();

    act(() => screen.getByRole('button', { name: 'Add' }).click());
    expect(stackTitles()).toEqual(['Toast 1']);

    act(() => vi.advanceTimersByTime(4999));
    expect(stackTitles()).toEqual(['Toast 1']);

    act(() => vi.advanceTimersByTime(1));
    expect(stackTitles()).toEqual([]);
  });

  it('keeps a toast open with duration 0', () => {
    vi.useFakeTimers();
    renderToasts();

    act(() => screen.getByRole('button', { name: 'Add sticky' }).click());
    act(() => vi.advanceTimersByTime(60000));

    expect(stackTitles()).toEqual(['Sticky']);
    expect(screen.getByRole('alert')).toHaveAttribute('data-status', 'error');
  });

  it('dismisses by id', async () => {
    const user = userEvent.setup();
    renderToasts();

    await user.click(screen.getByRole('button', { name: 'Add' }));
    await user.click(screen.getByRole('button', { name: 'Add sticky' }));
    await user.click(screen.getByRole('button', { name: 'Dismiss last' }));

    expect(stackTitles()).toEqual(['Toast 1']);
  });

  it('dismisses through the toast close button', async () => {
    const user = userEvent.setup();
    renderToasts();

    await user.click(screen.getByRole('button', { name: 'Add sticky' }));
    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(stackTitles()).toEqual([]);
  });

  it('has no axe violations with toasts open', async () => {
    const user = userEvent.setup();
    const { container } = renderToasts();

    await user.click(screen.getByRole('button', { name: 'Add' }));
    await user.click(screen.getByRole('button', { name: 'Add sticky' }));

    expect(await axe(container)).toHaveNoViolations();
  });
});
