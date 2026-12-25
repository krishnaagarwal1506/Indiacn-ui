import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { ConsentCapture } from '@/components/blocks/consent-capture/consent-capture';
import { ConsentHistory } from '@/components/blocks/consent-capture/consent-history';
import { ConsentLog } from '@/components/blocks/consent-capture/consent-log';
import {
  ConsentCaptureDataSharing,
  ConsentCaptureDefault,
  ConsentCaptureHistory,
  ConsentCaptureLog,
  ConsentCaptureManage,
  ConsentCaptureNotGiven,
  ConsentCaptureWithdraw,
} from '@/components/examples/blocks/consent-capture-demo';

const ITEMS = [
  { id: 'docs', title: 'Documents', subItems: [{ id: 'pan', label: 'PAN', required: true }] },
  { id: 'email', title: 'Email' },
];

/** Renders the request with spies. */
const renderRequest = (props: Partial<Parameters<typeof ConsentCapture>[0]> = {}) => {
  const onAllow = vi.fn();
  const onDeny = vi.fn();
  render(<ConsentCapture items={ITEMS} onAllow={onAllow} onDeny={onDeny} {...props} />);
  return { onAllow, onDeny };
};

/** Clicks a button by name. */
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
/** Clicks a checkbox by name. */
const tick = (name: string) => fireEvent.click(screen.getByRole('checkbox', { name }));

describe('ConsentCapture', () => {
  it('starts with nothing ticked', () => {
    render(<ConsentCaptureDefault />);
    for (const box of screen.getAllByRole('checkbox')) expect(box).not.toBeChecked();
  });

  it('points at a missing required item, even in a closed group', () => {
    const { onAllow } = renderRequest();
    click('Documents');
    click('Allow');

    const box = screen.getByRole('checkbox', { name: 'PAN' });
    expect(box).toHaveFocus();
    expect(box).toHaveAccessibleDescription('You must agree to this to continue.');
    expect(screen.getByRole('alert')).toHaveTextContent('Tick the items marked as required');
    expect(onAllow).not.toHaveBeenCalled();
  });

  it('asks for at least one item when none is required', () => {
    const { onAllow } = renderRequest({ items: [ITEMS[1]] });
    click('Allow');

    expect(screen.getByRole('alert')).toHaveTextContent('Tick at least one item');
    expect(screen.getByRole('checkbox', { name: 'Email' })).toHaveFocus();
    expect(onAllow).not.toHaveBeenCalled();
  });

  it('sends the ticked ids once and shows an error from the server', async () => {
    let finish: (message?: string) => void = () => undefined;
    const onAllow = vi.fn(() => new Promise<string | undefined>(resolve => (finish = resolve)));
    renderRequest({ onAllow });
    tick('PAN');
    click('Allow');
    click('Allow');

    expect(onAllow).toHaveBeenCalledTimes(1);
    expect(onAllow).toHaveBeenCalledWith(['pan']);
    expect(screen.getByRole('button', { name: 'Allow' })).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('button', { name: 'Deny' })).toBeDisabled();
    await act(async () => finish('The consent service is down.'));
    expect(screen.getByRole('alert')).toHaveTextContent('The consent service is down.');
  });

  it('records a refusal, clears the ticks and says what it means', async () => {
    const { onDeny } = renderRequest();
    tick('Email');
    await act(async () => click('Deny'));

    expect(onDeny).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('alert')).toHaveTextContent('You have not given consent.');
    expect(screen.getByRole('checkbox', { name: 'Email' })).not.toBeChecked();
  });
});

describe('ConsentLog', () => {
  it('confirms, withdraws one consent and says so', async () => {
    render(<ConsentCaptureManage />);
    expect(screen.getAllByRole('button', { name: /^Withdraw/ })).toHaveLength(1);

    click('Withdraw consent for SMS Gateway');
    const dialog = screen.getByRole('dialog', { name: 'Withdraw consent for SMS Gateway?' });
    expect(dialog).toHaveAccessibleDescription(/will stop status alerts/);
    await act(async () =>
      fireEvent.click(within(dialog).getByRole('button', { name: 'Withdraw consent' })),
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Consent withdrawn for SMS Gateway.');
    expect(screen.getByText('Withdrawn')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveFocus());
  });

  it('keeps the dialog open when withdrawing fails', async () => {
    render(
      <ConsentLog
        items={[{ id: 'a', title: 'Email', status: 'shared' }]}
        initialWithdraw='all'
        onWithdrawAll={vi.fn().mockRejectedValue(new Error('offline'))}
      />,
    );
    const dialog = screen.getByRole('dialog', { name: 'Withdraw consent?' });
    await act(async () =>
      fireEvent.click(within(dialog).getByRole('button', { name: 'Withdraw consent' })),
    );
    expect(within(dialog).getByRole('alert')).toHaveTextContent('Nothing was changed.');
  });
});

describe('ConsentHistory', () => {
  it('filters by scheme and says how many are shown', () => {
    render(<ConsentCaptureHistory />);
    expect(screen.getByRole('status')).toHaveTextContent('Showing 4 of 4 consents');

    fireEvent.click(screen.getByRole('radio', { name: 'PMAY' }));
    expect(screen.getByRole('status')).toHaveTextContent('Showing 1 of 4 consents');
    expect(screen.getByRole('rowheader')).toHaveTextContent('Housing Board');
  });

  it('has no filter for a single scheme', () => {
    render(<ConsentHistory records={[]} />);
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument();
  });
});

describe('Consent capture accessibility', () => {
  it.each([
    ['default', ConsentCaptureDefault],
    ['not given', ConsentCaptureNotGiven],
    ['log', ConsentCaptureLog],
    ['data sharing', ConsentCaptureDataSharing],
    ['manage', ConsentCaptureManage],
    ['withdraw', ConsentCaptureWithdraw],
    ['history', ConsentCaptureHistory],
  ])('has no violations: %s', async (_name, Screen) => {
    const { baseElement } = render(<Screen />);
    expect(await axe(baseElement)).toHaveNoViolations();
  });
});
