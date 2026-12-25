'use client';

import { useCallback, useState } from 'react';

import { PortalShell } from '@/components/blocks/portal-shell/portal-shell';
import { PageTitle } from '@/components/blocks/portal-shell/titles';
import {
  type IReminder,
  Reminders,
  type TReminderKind,
} from '@/components/blocks/reminders/reminders';
import { Body1 } from '@/components/ui/typography';

const REMINDERS: Record<TReminderKind, IReminder> = {
  appointment: {
    id: 'inspection',
    kind: 'appointment',
    title: 'Field inspection in 1 hour',
    message: 'Your field inspection is at 11:00 AM today. Revenue Inspector, Sector 12 office.',
    link: { label: 'Get directions', href: '#directions' },
  },
  'certificate-ready': {
    id: 'income-ready',
    kind: 'certificate-ready',
    title: 'Your Income Certificate is ready',
    message: 'It was issued on 22 Apr 2026. You can download it now.',
    link: { label: 'Download certificate', href: '#download' },
  },
  'certificate-expiring': {
    id: 'income-expiry',
    kind: 'certificate-expiring',
    title: '30 days before expiry',
    message:
      'Your Income Certificate expires on 15 May 2026 (30 days away). Renew early to avoid a service gap.',
    link: { label: 'Renew certificate', href: '#renew' },
  },
  'draft-expiring': {
    id: 'draft-five',
    kind: 'draft-expiring',
    title: '5 days before expiry',
    message: 'Your Income Certificate draft expires in 5 days (16 Apr).',
    link: { label: 'Resume application', href: '#resume' },
  },
  'draft-last-days': {
    id: 'draft-two',
    kind: 'draft-last-days',
    title: '2 days before expiry',
    message:
      'Only 2 days left. Submit your Income Certificate application before 16 Apr or your draft will be deleted.',
    link: { label: 'Resume application', href: '#resume' },
  },
  'draft-expired': {
    id: 'draft-gone',
    kind: 'draft-expired',
    title: 'Your draft has expired',
    message: 'Your Income Certificate draft expired on 16 Apr. Your saved data has been removed.',
    link: { label: 'Start a new application', href: '#apply' },
  },
  'submission-error': {
    id: 'not-submitted',
    kind: 'submission-error',
    title: 'Your application was not submitted',
    message:
      'We could not submit your Income Certificate application. Your answers are saved as a draft.',
    link: { label: 'Review and submit again', href: '#review' },
  },
};

function RemindersDemo({ kinds }: { kinds: TReminderKind[] }) {
  const [reminders, setReminders] = useState(() => kinds.map(kind => REMINDERS[kind]));
  const handleDismiss = useCallback((id: string) => {
    setReminders(current => current.filter(reminder => reminder.id !== id));
  }, []);

  return (
    <PortalShell>
      <PageTitle>My applications</PageTitle>
      <Body1 className='mt-2 text-neutral-700'>
        Track your applications and download your certificates.
      </Body1>
      <Reminders reminders={reminders} onDismiss={handleDismiss} />
    </PortalShell>
  );
}

const APPOINTMENT: TReminderKind[] = ['appointment'];
const CERTIFICATE_READY: TReminderKind[] = ['certificate-ready'];
const CERTIFICATE_EXPIRING: TReminderKind[] = ['certificate-expiring'];
const DRAFT_EXPIRING: TReminderKind[] = ['draft-expiring'];
const DRAFT_LAST_DAYS: TReminderKind[] = ['draft-last-days'];
const DRAFT_EXPIRED: TReminderKind[] = ['draft-expired'];
const SUBMISSION_ERROR: TReminderKind[] = ['submission-error'];
const SEVERAL: TReminderKind[] = ['submission-error', 'draft-expiring', 'appointment'];

export function RemindersAppointment() {
  return <RemindersDemo kinds={APPOINTMENT} />;
}

export function RemindersCertificateReady() {
  return <RemindersDemo kinds={CERTIFICATE_READY} />;
}

export function RemindersCertificateExpiring() {
  return <RemindersDemo kinds={CERTIFICATE_EXPIRING} />;
}

export function RemindersDraftExpiring() {
  return <RemindersDemo kinds={DRAFT_EXPIRING} />;
}

export function RemindersDraftLastDays() {
  return <RemindersDemo kinds={DRAFT_LAST_DAYS} />;
}

export function RemindersDraftExpired() {
  return <RemindersDemo kinds={DRAFT_EXPIRED} />;
}

export function RemindersSubmissionError() {
  return <RemindersDemo kinds={SUBMISSION_ERROR} />;
}

export function RemindersSeveral() {
  return <RemindersDemo kinds={SEVERAL} />;
}
