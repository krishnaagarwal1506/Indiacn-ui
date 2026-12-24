import {
  MessageTemplatesAction,
  MessageTemplatesHindi,
  MessageTemplatesPlainText,
  MessageTemplatesSms,
  MessageTemplatesStatus,
  MessageTemplatesSubmission,
} from '@/components/examples/blocks/message-templates-demo';
import {
  NotificationCentreBell,
  NotificationCentreEmpty,
  NotificationCentreList,
  NotificationCentreUnread,
} from '@/components/examples/blocks/notification-centre-demo';
import {
  NotificationPreferencesChannels,
  NotificationPreferencesFrequency,
  NotificationPreferencesMandatory,
  NotificationPreferencesServices,
  NotificationPreferencesSubscriptions,
  NotificationPreferencesWhatsapp,
  NotificationPreferencesWhatsappOn,
} from '@/components/examples/blocks/notification-preferences-demo';
import {
  RemindersAppointment,
  RemindersCertificateExpiring,
  RemindersCertificateReady,
  RemindersDraftExpired,
  RemindersDraftExpiring,
  RemindersDraftLastDays,
  RemindersSeveral,
  RemindersSubmissionError,
} from '@/components/examples/blocks/reminders-demo';
import {
  StatusUpdatesInApp,
  StatusUpdatesLive,
  StatusUpdatesOffline,
  StatusUpdatesReconnecting,
} from '@/components/examples/blocks/status-updates-demo';

import type { IBlock } from '@/registry/blocks/types';

export const NOTIFICATIONS_BLOCKS: IBlock[] = [
  {
    name: 'notification-centre',
    title: 'Notification Centre',
    screens: [
      { id: 'list', title: 'Notification list', component: NotificationCentreList },
      { id: 'bell', title: 'Header bell', component: NotificationCentreBell, height: 420 },
      { id: 'unread', title: 'Unread filter', component: NotificationCentreUnread },
      { id: 'empty', title: 'Empty', component: NotificationCentreEmpty },
    ],
  },
  {
    name: 'notification-preferences',
    title: 'Notification Preferences',
    screens: [
      { id: 'channels', title: 'Channels', component: NotificationPreferencesChannels },
      { id: 'frequency', title: 'Update frequency', component: NotificationPreferencesFrequency },
      { id: 'services', title: 'Per service', component: NotificationPreferencesServices },
      { id: 'mandatory', title: 'Mandatory', component: NotificationPreferencesMandatory },
      { id: 'whatsapp', title: 'WhatsApp opt-in', component: NotificationPreferencesWhatsapp },
      { id: 'whatsapp-on', title: 'WhatsApp on', component: NotificationPreferencesWhatsappOn },
      {
        id: 'subscriptions',
        title: 'All subscriptions',
        component: NotificationPreferencesSubscriptions,
        height: 900,
      },
    ],
  },
  {
    name: 'status-updates',
    title: 'Proactive Status Updates',
    screens: [
      { id: 'in-app', title: 'In-app update', component: StatusUpdatesInApp, height: 960 },
      { id: 'live', title: 'Live connection', component: StatusUpdatesLive, height: 960 },
      {
        id: 'reconnecting',
        title: 'Reconnecting',
        component: StatusUpdatesReconnecting,
        height: 960,
      },
      { id: 'offline', title: 'Refresh prompt', component: StatusUpdatesOffline, height: 1100 },
    ],
  },
  {
    name: 'reminders',
    title: 'Reminders',
    screens: [
      { id: 'appointment', title: 'Appointment', component: RemindersAppointment, height: 560 },
      {
        id: 'certificate-ready',
        title: 'Certificate ready',
        component: RemindersCertificateReady,
        height: 560,
      },
      {
        id: 'certificate-expiring',
        title: 'Certificate expiring',
        component: RemindersCertificateExpiring,
        height: 560,
      },
      {
        id: 'draft-expiring',
        title: 'Draft expiring',
        component: RemindersDraftExpiring,
        height: 560,
      },
      {
        id: 'draft-last-days',
        title: 'Draft: last days',
        component: RemindersDraftLastDays,
        height: 560,
      },
      {
        id: 'draft-expired',
        title: 'Draft expired',
        component: RemindersDraftExpired,
        height: 560,
      },
      {
        id: 'submission-error',
        title: 'Submission error',
        component: RemindersSubmissionError,
        height: 560,
      },
      { id: 'several', title: 'Several at once', component: RemindersSeveral },
    ],
  },
  {
    name: 'message-templates',
    title: 'SMS and Email Templates',
    screens: [
      {
        id: 'submission',
        title: 'Submission confirmation email',
        component: MessageTemplatesSubmission,
        height: 1200,
      },
      {
        id: 'status',
        title: 'Status update email',
        component: MessageTemplatesStatus,
        height: 1200,
      },
      {
        id: 'action',
        title: 'Action required email',
        component: MessageTemplatesAction,
        height: 1200,
      },
      {
        id: 'plain-text',
        title: 'Plain-text version',
        component: MessageTemplatesPlainText,
        height: 1200,
      },
      { id: 'sms', title: 'SMS', component: MessageTemplatesSms },
      { id: 'hindi', title: 'Hindi', component: MessageTemplatesHindi, height: 1200 },
    ],
  },
];
