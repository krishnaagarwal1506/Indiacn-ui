'use client';

import {
  PREFERENCES,
  FREQUENCIES,
  MANDATORY,
  WHATSAPP_CONTENTS,
} from '@/components/blocks/notification-preferences/data';
import {
  type INotificationPreferences,
  NotificationPreferences,
  type TPreferencesTab,
} from '@/components/blocks/notification-preferences/notification-preferences';

export { default as NotificationPreferencesChannels } from '@/components/blocks/notification-preferences/page';

const WITH_WHATSAPP: INotificationPreferences = { ...PREFERENCES, whatsapp: true };

interface IDemoProps {
  tab: TPreferencesTab;
  value?: INotificationPreferences;
}

function PreferencesDemo({ tab, value = PREFERENCES }: IDemoProps) {
  return (
    <NotificationPreferences
      defaultTab={tab}
      defaultValue={value}
      frequencies={FREQUENCIES}
      mandatory={MANDATORY}
      whatsappNumber='+91 98765 43210'
      whatsappContents={WHATSAPP_CONTENTS}
    />
  );
}

export function NotificationPreferencesFrequency() {
  return <PreferencesDemo tab='frequency' />;
}

export function NotificationPreferencesServices() {
  return <PreferencesDemo tab='services' />;
}

export function NotificationPreferencesMandatory() {
  return <PreferencesDemo tab='mandatory' />;
}

export function NotificationPreferencesWhatsapp() {
  return <PreferencesDemo tab='whatsapp' />;
}

export function NotificationPreferencesWhatsappOn() {
  return <PreferencesDemo tab='whatsapp' value={WITH_WHATSAPP} />;
}

export function NotificationPreferencesSubscriptions() {
  return <PreferencesDemo tab='subscriptions' />;
}
