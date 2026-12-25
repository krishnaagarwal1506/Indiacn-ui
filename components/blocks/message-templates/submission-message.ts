import { createMessage } from '@/components/blocks/message-templates/create-message';

import type { IApplicationMessage, IMessage } from '@/components/blocks/message-templates/types';

interface ISubmissionMessage extends IApplicationMessage {
  submittedOn: string;
  expectedBy: string;
  /** Such as "7-10 working days". */
  processingTime: string;
}

/** "We received your application", in English. */
function createSubmissionMessage({
  recipientName,
  serviceName,
  reference,
  department,
  url,
  steps,
  submittedOn,
  expectedBy,
  processingTime,
}: ISubmissionMessage): IMessage {
  return createMessage({
    subject: `Your ${serviceName} application has been submitted`,
    greeting: `Dear ${recipientName},`,
    paragraphs: [
      `We have received your application. The ${department.name} will review it and notify you of the decision. The processing time is typically ${processingTime}.`,
    ],
    details: [
      { label: 'Application reference', value: reference },
      { label: 'Submitted on', value: submittedOn },
      { label: 'Department', value: department.name },
      { label: 'Expected by', value: expectedBy },
    ],
    department,
    link: { label: 'Track your application', href: url },
    next: steps && {
      title: 'What happens next',
      description: 'Your application moves through these stages. We will email you at each step.',
      steps,
    },
    sms: `${serviceName} application submitted. Reference: ${reference}. Expected by ${expectedBy}. ${department.name}.`,
  });
}

export type { ISubmissionMessage };
export { createSubmissionMessage };
