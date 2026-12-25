'use client';

import { Alert, AlertDescription, AlertFooter, AlertLink, AlertTitle } from '@/components/ui/alert';
import { cn } from '@/lib/utils';

type TReminderKind =
  | 'appointment'
  | 'certificate-ready'
  | 'certificate-expiring'
  | 'draft-expiring'
  | 'draft-last-days'
  | 'draft-expired'
  | 'submission-error';

/** Status of each kind. A draft gets more urgent as its last day comes closer, as in UX4G. */
const KIND_STATUS = {
  appointment: 'success',
  'certificate-ready': 'success',
  'certificate-expiring': 'info',
  'draft-expiring': 'warning',
  'draft-last-days': 'error',
  'draft-expired': 'error',
  'submission-error': 'error',
} as const;

/** Read before the title, so the kind is not carried by the colour and icon alone. */
const KIND_LABELS: Record<TReminderKind, string> = {
  appointment: 'Appointment reminder',
  'certificate-ready': 'Certificate ready',
  'certificate-expiring': 'Certificate reminder',
  'draft-expiring': 'Draft reminder',
  'draft-last-days': 'Urgent draft reminder',
  'draft-expired': 'Draft expired',
  'submission-error': 'Submission error',
};

interface IReminder {
  id: string;
  kind: TReminderKind;
  title: string;
  message: string;
  /** Where to act on it. Say what the link does; never show a bare short URL. */
  link?: { label: string; href: string };
}

interface IRemindersProps {
  /** Most urgent first. */
  reminders: IReminder[];
  /** Called when a reminder is closed. Store it, so it does not come back on the next page. */
  onDismiss?: (id: string) => void;
  /** `fixed` keeps them in the bottom corner of the window; `inline` leaves them in the page. */
  placement?: 'fixed' | 'inline';
  /** Name of the region for screen readers. */
  label?: string;
  className?: string;
}

/** Time-sensitive reminders, as cards in the corner of the page. */
function Reminders({
  reminders,
  onDismiss,
  placement = 'fixed',
  label = 'Reminders',
  className,
}: IRemindersProps) {
  return (
    <section
      aria-label={label}
      // Mounted even when empty, so a reminder that arrives later is announced.
      aria-live='polite'
      className={cn(
        placement === 'fixed' &&
          'mobile:inset-x-3 mobile:bottom-3 mobile:w-auto fixed right-5 bottom-5 z-40 max-h-[calc(100dvh-2.5rem)] w-[35rem] overflow-y-auto',
        placement === 'fixed' && reminders.length === 0 && 'pointer-events-none',
        className,
      )}
    >
      <ul role='list' className='m-0 flex list-none flex-col gap-4 p-0'>
        {reminders.map(({ id, kind, title, message, link }) => (
          <li key={id} className='m-0 p-0'>
            <Alert
              dismissible
              status={KIND_STATUS[kind]}
              statusLabel={KIND_LABELS[kind]}
              closeLabel={`Close reminder: ${title}`}
              onOpenChange={onDismiss?.bind(null, id)}
              className='w-full max-w-full'
            >
              <AlertTitle>{title}</AlertTitle>
              <AlertDescription className='break-words'>{message}</AlertDescription>
              {link && (
                <AlertFooter className='pb-0'>
                  <AlertLink
                    href={link.href}
                    className='mobile:min-h-11 inline-flex items-center whitespace-normal'
                  >
                    {link.label}
                  </AlertLink>
                </AlertFooter>
              )}
            </Alert>
          </li>
        ))}
      </ul>
    </section>
  );
}

export type { IReminder, IRemindersProps, TReminderKind };
export { Reminders };
