import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  type INotificationPreferencesProps,
  NotificationPreferences,
} from '@/components/blocks/notification-preferences/notification-preferences';
import {
  NotificationPreferencesChannels,
  NotificationPreferencesFrequency,
  NotificationPreferencesMandatory,
  NotificationPreferencesServices,
  NotificationPreferencesSubscriptions,
  NotificationPreferencesWhatsapp,
  NotificationPreferencesWhatsappOn,
} from '@/components/examples/blocks/notification-preferences-demo';

const TOGGLES = [
  { id: 'a', label: 'Alpha', enabled: true },
  { id: 'b', label: 'Beta', enabled: true },
];

/** The page with two options in each list. */
const renderPreferences = (props: Partial<INotificationPreferencesProps> = {}) =>
  render(
    <NotificationPreferences
      defaultValue={{
        channels: TOGGLES,
        frequency: 'now',
        services: [{ id: 'pan', label: 'PAN Correction', preferences: TOGGLES }],
        subscriptions: TOGGLES,
        whatsapp: false,
      }}
      frequencies={[
        { id: 'now', label: 'Immediately' },
        { id: 'daily', label: 'Daily' },
      ]}
      mandatory={[{ id: 'sla', label: 'SLA breach alerts' }]}
      whatsappNumber='+91 98765 43210'
      whatsappContents={['Status changes']}
      {...props}
    />,
  );

/** The switch with this name. */
const getSwitch = (name: string) => screen.getByRole('switch', { name });
/** Clicks and waits for the save to settle. */
const click = async (element: HTMLElement) => {
  await act(async () => {
    fireEvent.click(element);
  });
};

describe('NotificationPreferences', () => {
  it('saves each change on its own', async () => {
    const onChange = vi.fn();
    renderPreferences({ onChange });

    await click(getSwitch('Alpha'));
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ type: 'channel', id: 'a', enabled: false });
    expect(getSwitch('Alpha')).not.toBeChecked();
    expect(screen.getByRole('status')).toHaveTextContent('Changes saved');
  });

  it('takes back only the change that failed', async () => {
    const onChange = vi.fn(({ id }: { id?: string }) =>
      Promise.resolve(id === 'a' ? { error: 'The server is busy.' } : {}),
    );
    renderPreferences({ onChange: onChange as INotificationPreferencesProps['onChange'] });

    await act(async () => {
      fireEvent.click(getSwitch('Alpha'));
      fireEvent.click(getSwitch('Beta'));
    });
    expect(getSwitch('Alpha')).toBeChecked();
    expect(getSwitch('Beta')).not.toBeChecked();
    expect(screen.getByRole('alert')).toHaveTextContent('The server is busy.');
  });

  it('ignores a control that is still saving', async () => {
    let finish: () => void = () => undefined;
    const onChange = vi.fn(() => new Promise<void>(resolve => (finish = resolve)));
    renderPreferences({ onChange });

    fireEvent.click(getSwitch('Alpha'));
    fireEvent.click(getSwitch('Alpha'));
    expect(onChange).toHaveBeenCalledOnce();
    expect(screen.getByRole('status')).toHaveTextContent('Saving');
    await act(async () => finish());
  });

  it('reports the frequency and the service of a change', async () => {
    const onChange = vi.fn();
    const { unmount } = renderPreferences({ onChange, defaultTab: 'frequency' });
    await click(screen.getByRole('radio', { name: 'Daily' }));
    expect(onChange).toHaveBeenLastCalledWith({ type: 'frequency', id: 'daily' });
    unmount();

    renderPreferences({ onChange, defaultTab: 'services' });
    await click(getSwitch('Beta'));
    expect(onChange).toHaveBeenLastCalledWith({
      type: 'service',
      serviceId: 'pan',
      id: 'b',
      enabled: false,
    });
  });

  it('keeps mandatory notifications on', () => {
    renderPreferences({ defaultTab: 'mandatory' });

    expect(getSwitch('SLA breach alerts')).toBeChecked();
    expect(getSwitch('SLA breach alerts')).toBeDisabled();
    expect(screen.getByText('Always on')).toBeInTheDocument();
  });

  it('cannot turn WhatsApp on from the channels, only from its consent panel', async () => {
    renderPreferences();
    expect(screen.queryByRole('switch', { name: /WhatsApp/ })).not.toBeInTheDocument();

    await click(screen.getByRole('button', { name: 'Set up WhatsApp' }));
    expect(screen.getByRole('heading', { name: 'WhatsApp notifications' })).toHaveFocus();
  });

  it('asks for WhatsApp consent, which is never ticked in advance', async () => {
    const onChange = vi.fn();
    renderPreferences({ onChange, defaultTab: 'whatsapp' });
    const box = screen.getByRole('checkbox', { name: /I consent/ });
    const enable = screen.getByRole('button', { name: 'Enable WhatsApp notifications' });
    expect(box).not.toBeChecked();

    await click(enable);
    expect(onChange).not.toHaveBeenCalled();
    expect(box).toHaveFocus();
    expect(box).toHaveAccessibleDescription(/Tick the box/);

    await click(box);
    await click(enable);
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ type: 'whatsapp', enabled: true });
    expect(screen.getByText('WhatsApp notifications are on')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'WhatsApp notifications' })).toHaveFocus();
  });

  it('lets the person withdraw WhatsApp consent', async () => {
    render(<NotificationPreferencesWhatsappOn />);

    await click(screen.getByRole('button', { name: 'Withdraw consent' }));
    await waitFor(() => expect(screen.getByRole('checkbox')).not.toBeChecked());
  });

  it.each([
    ['channels', NotificationPreferencesChannels],
    ['frequency', NotificationPreferencesFrequency],
    ['services', NotificationPreferencesServices],
    ['mandatory', NotificationPreferencesMandatory],
    ['WhatsApp', NotificationPreferencesWhatsapp],
    ['WhatsApp on', NotificationPreferencesWhatsappOn],
    ['subscriptions', NotificationPreferencesSubscriptions],
  ])('has no accessibility violations in %s', async (_name, Screen) => {
    render(<Screen />);

    expect(await axe(screen.getByRole('tabpanel'))).toHaveNoViolations();
  });
});
