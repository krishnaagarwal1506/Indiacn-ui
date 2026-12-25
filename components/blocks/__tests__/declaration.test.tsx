import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { Declaration } from '@/components/blocks/declaration/declaration';
import {
  DeclarationAfterScroll,
  DeclarationDefault,
} from '@/components/examples/blocks/declaration-demo';

/** Runs the resize callback of an element. jsdom has no ResizeObserver. */
const RESIZE_CALLBACKS = new Map<Element, () => void>();

beforeEach(() => {
  RESIZE_CALLBACKS.clear();
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(private callback: () => void) {}
      observe(element: Element) {
        RESIZE_CALLBACKS.set(element, this.callback);
      }
      unobserve() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
});

const CLAUSES = ['Everything here is true.', 'My documents are genuine.'];

/** jsdom has no layout, so the box gets its sizes here. */
const scrollTo = (scrollTop: number) => {
  const box = screen.getByRole('region', { name: 'Declaration text' });
  Object.defineProperties(box, {
    scrollHeight: { value: 600, configurable: true },
    clientHeight: { value: 200, configurable: true },
    scrollTop: { value: scrollTop, configurable: true },
  });
  fireEvent.scroll(box);
};
/** The agreement checkbox. */
const agreeBox = () => screen.getByRole('checkbox', { name: /I have read and agree/ });
/** The submit button. */
const submit = () => screen.getByRole('button', { name: 'Submit application' });
/** The signature field. */
const nameField = () => screen.getByRole('textbox', { name: /Enter your full name/ });

describe('Declaration', () => {
  it('turns on the box only at the end of the text', () => {
    render(<Declaration clauses={CLAUSES} onSubmit={vi.fn()} />);
    expect(screen.getByRole('region', { name: 'Declaration text' })).toHaveAttribute(
      'tabindex',
      '0',
    );
    expect(agreeBox()).toBeDisabled();
    expect(submit()).toHaveAccessibleDescription(/Read to the end/);

    scrollTo(200);
    expect(agreeBox()).toBeDisabled();
    scrollTo(400);
    expect(agreeBox()).toBeEnabled();
    expect(agreeBox()).not.toBeChecked();
    expect(screen.getByRole('status')).toHaveTextContent('You have reached the end.');
    expect(submit()).toBeDisabled();
  });

  it('does not ask to scroll a text that fits', () => {
    render(<Declaration clauses={CLAUSES} onSubmit={vi.fn()} />);
    act(() => RESIZE_CALLBACKS.get(screen.getByRole('region', { name: 'Declaration text' }))?.());

    expect(agreeBox()).toBeEnabled();
  });

  it('sends focus from the scroll button to the box', () => {
    render(<Declaration clauses={CLAUSES} onSubmit={vi.fn()} />);
    screen.getByRole('button', { name: 'Scroll to read more' }).focus();
    scrollTo(400);

    expect(screen.queryByRole('button', { name: 'Scroll to read more' })).not.toBeInTheDocument();
    expect(agreeBox()).toHaveFocus();
  });

  it('needs a typed name', async () => {
    const onSubmit = vi.fn();
    render(<Declaration clauses={CLAUSES} initialStep='agree' onSubmit={onSubmit} />);
    fireEvent.click(agreeBox());
    fireEvent.change(nameField(), { target: { value: '   ' } });
    fireEvent.click(submit());

    expect(nameField()).toHaveFocus();
    expect(nameField()).toBeInvalid();
    expect(nameField()).toHaveAccessibleDescription('Enter your full name.');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits once and shows an error from the server', async () => {
    let finish: (message?: string) => void = () => undefined;
    const onSubmit = vi.fn(() => new Promise<string | undefined>(resolve => (finish = resolve)));
    render(<Declaration clauses={CLAUSES} initialStep='agree' onSubmit={onSubmit} />);
    fireEvent.click(agreeBox());
    fireEvent.change(nameField(), { target: { value: ' Asha Rao ' } });
    fireEvent.click(submit());
    fireEvent.click(submit());

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({ name: 'Asha Rao' });
    expect(submit()).toHaveAttribute('aria-busy', 'true');
    await act(async () => finish('The name does not match.'));
    expect(screen.getByRole('alert')).toHaveTextContent('The name does not match.');
    expect(submit()).not.toHaveAttribute('aria-busy');
  });

  it.each([
    ['default', DeclarationDefault],
    ['after reading', DeclarationAfterScroll],
  ])('has no accessibility violations: %s', async (_name, Screen) => {
    const { container } = render(<Screen />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
