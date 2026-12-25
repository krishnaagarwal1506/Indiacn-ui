import { createMessage } from '@/components/blocks/message-templates/create-message';

import type { IApplicationMessage, IMessage } from '@/components/blocks/message-templates/types';

interface IActionMessage extends IApplicationMessage {
  /** What the person has to provide, such as "Updated income proof (PDF, JPG, max 5 MB)". */
  requirement: string;
  deadline: string;
  /** Why it is needed and what happens if they do not respond. */
  reason: string;
  /** Text of the button. */
  actionLabel?: string;
}

/** "Action required", in English. */
function createActionMessage({
  recipientName,
  serviceName,
  reference,
  department,
  url,
  steps,
  requirement,
  deadline,
  reason,
  actionLabel = 'Upload now',
}: IActionMessage): IMessage {
  return createMessage({
    subject: `Action required on your ${serviceName} application`,
    banner: `Action required by ${deadline}`,
    greeting: `Dear ${recipientName},`,
    paragraphs: [reason],
    details: [
      { label: 'Application reference', value: reference },
      { label: 'Required', value: requirement },
      { label: 'Deadline', value: deadline },
    ],
    department,
    link: { label: actionLabel, href: url },
    next: steps && { title: 'What happens next', steps },
    sms: `Action required by ${deadline}: ${requirement}. ${serviceName} application ${reference}. ${department.name}.`,
  });
}

export type { IActionMessage };
export { createActionMessage };
