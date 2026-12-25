import { createMessage } from '@/components/blocks/message-templates/create-message';

import type { IApplicationMessage, IMessage } from '@/components/blocks/message-templates/types';

interface IStatusMessage extends IApplicationMessage {
  currentStatus: string;
  previousStatus: string;
  updatedOn: string;
  /** What the change means and what comes next, in one or two sentences. */
  summary: string;
}

/** "Your application status has been updated", in English. */
function createStatusMessage({
  recipientName,
  serviceName,
  reference,
  department,
  url,
  steps,
  currentStatus,
  previousStatus,
  updatedOn,
  summary,
}: IStatusMessage): IMessage {
  return createMessage({
    subject: 'Your application status has been updated',
    greeting: `Dear ${recipientName},`,
    paragraphs: [summary],
    details: [
      { label: 'Application reference', value: reference },
      { label: 'Current status', value: currentStatus },
      { label: 'Previous status', value: previousStatus },
      { label: 'Updated on', value: updatedOn },
    ],
    department,
    link: { label: 'View timeline', href: url },
    next: steps && { title: 'What happens next', steps },
    sms: `${serviceName} application ${reference} is now: ${currentStatus}. ${department.name}.`,
  });
}

export type { IStatusMessage };
export { createStatusMessage };
