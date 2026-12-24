'use client';

import {
  type INotificationPreferences,
  type IPreferenceOption,
  NotificationPreferences,
  type TPreferencesTab,
} from '@/components/blocks/notification-preferences';

const SERVICE_PREFERENCES = [
  {
    id: 'status',
    label: 'Status updates',
    description: 'When your application changes stage',
    enabled: true,
  },
  {
    id: 'actions',
    label: 'Action reminders',
    description: 'When you need to upload or pay',
    enabled: true,
  },
  {
    id: 'expiry',
    label: 'Certificate expiry',
    description: 'Renewal reminders before expiry',
    enabled: false,
  },
];

const PREFERENCES: INotificationPreferences = {
  channels: [
    { id: 'sms', label: 'SMS', description: '+91 98765 43210', enabled: true },
    { id: 'email', label: 'Email', description: 'r•••••h@gmail.com', enabled: true },
    {
      id: 'app',
      label: 'App notifications',
      description: 'Push alerts on this device',
      enabled: false,
    },
  ],
  frequency: 'immediately',
  services: [
    { id: 'income', label: 'Income Certificate', preferences: SERVICE_PREFERENCES },
    { id: 'ration', label: 'Ration Card Renewal', preferences: SERVICE_PREFERENCES },
    { id: 'pan', label: 'PAN Correction', preferences: SERVICE_PREFERENCES },
    { id: 'birth', label: 'Birth Certificate', preferences: SERVICE_PREFERENCES },
  ],
  subscriptions: [
    {
      id: 'status',
      label: 'Status updates',
      description: 'Stage changes across all your applications',
      enabled: true,
    },
    {
      id: 'actions',
      label: 'Action reminders',
      description: 'Upload and payment reminders',
      enabled: true,
    },
    {
      id: 'expiry',
      label: 'Certificate expiry',
      description: 'Renewal reminders before documents expire',
      enabled: true,
    },
    {
      id: 'promotional',
      label: 'Promotional updates',
      description: 'New services and scheme announcements',
      enabled: false,
    },
  ],
  whatsapp: false,
};

const WITH_WHATSAPP: INotificationPreferences = { ...PREFERENCES, whatsapp: true };

const FREQUENCIES: IPreferenceOption[] = [
  {
    id: 'immediately',
    label: 'Immediately',
    description: 'Get each notification the moment it happens.',
  },
  {
    id: 'daily',
    label: 'Daily summary',
    description: 'Get a single email with all updates at the end of the day.',
  },
  {
    id: 'weekly',
    label: 'Weekly digest',
    description: 'Get a summary of all notifications once a week.',
  },
];

const MANDATORY: IPreferenceOption[] = [
  {
    id: 'sla',
    label: 'SLA breach alerts',
    description: 'Sent when an application crosses its service guarantee deadline.',
  },
  {
    id: 'rejection',
    label: 'Rejection notices',
    description: 'Sent if an application is rejected, with the reason and next steps.',
  },
  {
    id: 'deadlines',
    label: 'Legal and payment deadlines',
    description: 'Sent for statutory deadlines and fee payment due dates.',
  },
];

const WHATSAPP_CONTENTS = [
  'Application status changes',
  'Appointment reminders, one day and one hour before',
  'Action-required alerts with quick links',
];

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

export function NotificationPreferencesChannels() {
  return <PreferencesDemo tab='channels' />;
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
