import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { JourneyProgress } from '@/components/blocks/journey-progress/journey-progress';
import { JourneyStep } from '@/components/blocks/journey-progress/journey-step';
import {
  JourneyProgressDefault,
  JourneyProgressError,
  JourneyProgressResume,
} from '@/components/examples/blocks/journey-progress-demo';

const STEPS = ['Eligibility', 'Personal', 'Documents'];

/** jsdom has no ResizeObserver, which the Radix radio, checkbox and slider need. */
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeAll(() => {
  vi.stubGlobal('ResizeObserver', ResizeObserverStub);
});

describe('JourneyProgress', () => {
  it('says the step count and marks the current step', () => {
    render(<JourneyProgress steps={STEPS} current={1} />);

    expect(screen.getByText('Step 2 of 3: Personal')).toBeInTheDocument();
    const items = screen.getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('Eligibility: Completed');
    expect(items[1]).toHaveAttribute('aria-current', 'step');
    expect(items[2]).not.toHaveAttribute('aria-current');
  });

  it('keeps the current step marked when it has an error', () => {
    render(<JourneyProgress hasError steps={STEPS} current={1} />);

    const step = screen.getAllByRole('listitem')[1];
    expect(step).toHaveAttribute('aria-current', 'step');
    expect(step).toHaveTextContent('Needs attention');
  });
});

describe('JourneyStep', () => {
  it('ignores a second submit while saving and shows the returned message', async () => {
    let finish: (message: string) => void = () => undefined;
    const onContinue = vi.fn(() => new Promise<string>(resolve => (finish = resolve)));
    render(
      <JourneyStep header={null} steps={STEPS} current={0} title='Details' onContinue={onContinue}>
        <input aria-label='Name' name='name' defaultValue='Asha' />
      </JourneyStep>,
    );

    const button = screen.getByRole('button', { name: 'Continue' });
    await userEvent.click(button);
    await userEvent.type(screen.getByRole('textbox'), '{Enter}');
    expect(onContinue).toHaveBeenCalledTimes(1);
    expect(button).toHaveAttribute('aria-busy', 'true');

    finish('The server is busy.');
    expect(await screen.findByRole('alert')).toHaveTextContent('The server is busy.');
    expect(button).not.toHaveAttribute('aria-busy');
  });

  it('shows a message when the promise is rejected', async () => {
    const onContinue = () => Promise.reject(new Error('offline'));
    render(
      <JourneyStep header={null} steps={STEPS} current={0} title='Details' onContinue={onContinue}>
        Fields
      </JourneyStep>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong');
  });

  it('links each error to its field and focuses the first one', async () => {
    render(<JourneyProgressDefault />);

    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Documents: 4 errors found');
    const name = screen.getByRole('textbox', { name: /Full name/ });
    await waitFor(() => expect(name).toHaveFocus());
    expect(screen.getByRole('link', { name: 'Enter your full name.' })).toHaveAttribute(
      'href',
      `#${name.id}`,
    );
  });
});

describe('Journey progress screens', () => {
  it.each([
    ['default', JourneyProgressDefault],
    ['error', JourneyProgressError],
    ['resume', JourneyProgressResume],
  ])('%s has no axe violations', async (_name, Screen) => {
    const { container } = render(<Screen />);
    // The header has its own tests.
    expect(await axe(container.querySelector('main')!)).toHaveNoViolations();
  });
});
