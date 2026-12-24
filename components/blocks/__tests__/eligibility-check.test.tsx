import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { EligibilityCheck, type IEligibilityResult } from '@/components/blocks/eligibility-check';
import {
  EligibilityCheckEligible,
  EligibilityCheckIncome,
  EligibilityCheckMayBeEligible,
  EligibilityCheckNotEligible,
  EligibilityCheckStart,
} from '@/components/examples/blocks/eligibility-check-demo';

const QUESTIONS = [
  { id: 'resident', title: 'Do you live here?', options: [{ value: 'yes', label: 'Yes' }] },
  { id: 'adult', title: 'Are you over 18?', options: [{ value: 'yes', label: 'Yes' }] },
];
const RESULT: IEligibilityResult = {
  status: 'eligible',
  criteria: [{ label: 'Lives here', status: 'met' }],
};

/** Root-level function "renderCheck" should have a JSDoc comment */
/** The rules always pass. */
const checkAll = () => RESULT;

/** Root-level function "renderCheck" should have a JSDoc comment */
const renderCheck = (props: Partial<Parameters<typeof EligibilityCheck>[0]> = {}) =>
  render(
    <EligibilityCheck
      header={null}
      serviceName='Permit'
      questions={QUESTIONS}
      onCheck={checkAll}
      applyHref='#apply'
      alternativesHref='#other'
      {...props}
    />,
  );

/** Root-level function "heading" should have a JSDoc comment */
const heading = () => screen.getByRole('heading', { level: 1 });

/** jsdom has no ResizeObserver, which the Radix radio, checkbox and slider need. */
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeAll(() => {
  vi.stubGlobal('ResizeObserver', ResizeObserverStub);
});

describe('EligibilityCheck', () => {
  it('goes from the start to the result, moving focus to each heading', async () => {
    const onCheck = vi.fn(() => RESULT);
    renderCheck({ onCheck });
    expect(heading()).not.toHaveFocus();

    await userEvent.click(screen.getByRole('button', { name: 'Start eligibility check' }));
    expect(heading()).toHaveTextContent('Do you live here?');
    expect(heading()).toHaveFocus();

    await userEvent.click(screen.getByRole('radio', { name: 'Yes' }));
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    await userEvent.click(screen.getByRole('radio', { name: 'Yes' }));
    await userEvent.click(screen.getByRole('button', { name: 'Check eligibility' }));

    expect(onCheck).toHaveBeenCalledWith({ resident: 'yes', adult: 'yes' });
    expect(await screen.findByRole('heading', { name: "You're eligible" })).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Apply now' })).toHaveAttribute('href', '#apply');
  });

  it('asks for an answer before it continues', async () => {
    renderCheck({ initialStep: 0 });

    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Select an answer to continue.');
    expect(screen.getByRole('radio')).toHaveFocus();
    expect(heading()).toHaveTextContent('Do you live here?');
  });

  it('keeps the answer when going back', async () => {
    renderCheck({ initialStep: 1, initialAnswers: { resident: 'yes' } });

    await userEvent.click(screen.getByRole('button', { name: 'Back' }));

    expect(screen.getByRole('radio')).toBeChecked();
  });

  it('shows an error from the check and stays on the question', async () => {
    renderCheck({
      initialStep: 1,
      initialAnswers: { adult: 'yes' },
      onCheck: () => Promise.resolve('The service is down.'),
    });

    await userEvent.click(screen.getByRole('button', { name: 'Check eligibility' }));

    expect(await screen.findByText('The service is down.')).toBeInTheDocument();
    expect(heading()).toHaveTextContent('Are you over 18?');
  });

  it('clears the answers when checking again', async () => {
    renderCheck({
      initialStep: 'result',
      initialResult: RESULT,
      initialAnswers: { resident: 'yes' },
    });

    await userEvent.click(screen.getByRole('button', { name: 'Check again' }));
    await userEvent.click(screen.getByRole('button', { name: 'Start eligibility check' }));

    expect(screen.getByRole('radio')).not.toBeChecked();
  });

  it('sends people who are not eligible to other services', () => {
    render(<EligibilityCheckNotEligible />);

    expect(screen.getByRole('link', { name: 'Explore alternatives' })).toBeInTheDocument();
    expect(screen.getByText('Not met')).toBeInTheDocument();
  });

  it.each([
    ['start', EligibilityCheckStart],
    ['question', EligibilityCheckIncome],
    ['eligible', EligibilityCheckEligible],
    ['not eligible', EligibilityCheckNotEligible],
    ['may be eligible', EligibilityCheckMayBeEligible],
  ])('%s has no axe violations', async (_name, Screen) => {
    const { container } = render(<Screen />);
    // The header has its own tests.
    expect(await axe(container.querySelector('main')!)).toHaveNoViolations();
  });
});
