import { type INotificationPreferences } from '@/components/blocks/notification-preferences/notification-preferences';
import { type IPreferenceOption } from '@/components/blocks/notification-preferences/types';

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

export { PREFERENCES, FREQUENCIES, MANDATORY, WHATSAPP_CONTENTS };
