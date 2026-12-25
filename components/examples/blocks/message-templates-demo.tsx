import { createActionMessage } from '@/components/blocks/message-templates/action-message';
import { createMessage } from '@/components/blocks/message-templates/create-message';
import {
  type IMessagePreviewProps,
  MessagePreview,
} from '@/components/blocks/message-templates/message-preview';
import { createStatusMessage } from '@/components/blocks/message-templates/status-message';
import { createSubmissionMessage } from '@/components/blocks/message-templates/submission-message';
import { PortalShell } from '@/components/blocks/portal-shell/portal-shell';
import { PageTitle } from '@/components/blocks/portal-shell/titles';

import type { IMessage } from '@/components/blocks/message-templates/types';

const APPLICATION = {
  recipientName: 'Ramesh Kumar',
  serviceName: 'Income Certificate',
  reference: 'INC-2026-MH-04127',
  department: {
    name: 'Revenue Department',
    government: 'Government of Maharashtra - Government of India',
  },
  url: 'https://services.example.gov.in/applications/INC-2026-MH-04127',
};

const DECISION = 'The Tahsildar approves or rejects the application and records the reason.';
const ISSUED = 'Your Income Certificate becomes available to download from Aaple Sarkar.';
const RECEIVED = 'We received your application and issued reference INC-2026-MH-04127.';

const SUBMISSION = createSubmissionMessage({
  ...APPLICATION,
  submittedOn: '7 Apr 2026, 10:24 AM',
  expectedBy: '22 Apr 2026 (Est)',
  processingTime: '7-10 working days',
  steps: [
    { title: 'Application submitted', date: '7 Apr 2026, 10:24 AM', status: 'completed' },
    {
      title: 'Document verification',
      date: '8-11 Apr 2026',
      status: 'active',
      description:
        'The Revenue Department checks the documents you uploaded against your application. You do not need to do anything.',
    },
    { title: 'Field verification', date: 'Expected 12-16 Apr 2026' },
    { title: 'Decision by the Tahsildar', date: 'Expected by 20 Apr 2026' },
    { title: 'Certificate issued', date: 'Expected by 22 Apr 2026' },
  ],
});

const STATUS = createStatusMessage({
  ...APPLICATION,
  currentStatus: 'Under Review',
  previousStatus: 'Documents Verified',
  updatedOn: '11 Apr 2026, 09:03 AM',
  summary:
    'Your Income Certificate application has moved to the Officer Review stage. We will notify you again when a decision is made (typically within 3 working days).',
  steps: [
    {
      title: 'Application submitted',
      date: '7 Apr 2026, 10:24 AM',
      status: 'completed',
      description: RECEIVED,
    },
    {
      title: 'Documents verified',
      date: '11 Apr 2026, 09:03 AM',
      status: 'completed',
      description: 'Your income proof and identity documents were accepted.',
    },
    {
      title: 'Officer review',
      date: 'In progress since 11 Apr 2026',
      status: 'active',
      description:
        'A Revenue officer is reviewing your application. A decision is typically made within 3 working days.',
    },
    {
      title: 'Decision by the Tahsildar',
      date: 'Expected by 16 Apr 2026',
      description: DECISION,
    },
    { title: 'Certificate issued', date: 'After approval', description: ISSUED },
  ],
});

const ACTION = createActionMessage({
  ...APPLICATION,
  requirement: 'Updated income proof (PDF, JPG, max 5 MB)',
  deadline: '15 Apr 2026',
  reason:
    'To continue processing your application, we need an updated income proof. Please upload a clearer copy by the deadline below. If you do not respond, your application may be rejected.',
  steps: [
    {
      title: 'Application submitted',
      date: '7 Apr 2026, 10:24 AM',
      status: 'completed',
      description: RECEIVED,
    },
    {
      title: 'Document verification',
      date: 'Action needed by 15 Apr 2026',
      status: 'active',
      description:
        'We need a clearer copy of your income proof. Upload it before the deadline, or the application may be rejected.',
    },
    {
      title: 'Field verification',
      date: 'Begins once your document is accepted',
      description: 'A local officer may visit or call to confirm the details in your application.',
    },
    {
      title: 'Decision by the Tahsildar',
      date: 'Within 7-10 working days of verification',
      description: DECISION,
    },
    { title: 'Certificate issued', date: 'After approval', description: ISSUED },
  ],
});

const HINDI = createMessage({
  lang: 'hi',
  subject: 'आपका आय प्रमाण पत्र आवेदन जमा हो गया है',
  greeting: 'प्रिय रमेश कुमार,',
  paragraphs: ['हमें आपका आवेदन मिल गया है। निर्णय होने पर हम आपको सूचित करेंगे।'],
  details: [
    { label: 'आवेदन संख्या', value: 'INC-2026-MH-04127' },
    { label: 'जमा करने की तारीख', value: '7 अप्रैल 2026' },
  ],
  department: { name: 'राजस्व विभाग', government: 'महाराष्ट्र सरकार' },
  link: { label: 'आवेदन की स्थिति देखें', href: APPLICATION.url },
  sms: 'आपका आय प्रमाण पत्र आवेदन जमा हो गया है। आवेदन संख्या: INC-2026-MH-04127।',
});

interface IDemoProps extends Pick<IMessagePreviewProps, 'defaultView' | 'lang'> {
  title: string;
  message: IMessage;
}

function TemplateDemo({ title, ...props }: IDemoProps) {
  return (
    <PortalShell mainClassName='flex flex-col gap-5'>
      <PageTitle className='text-center'>{title}</PageTitle>
      <MessagePreview
        from='revenue@example.gov.in'
        to='ramesh.kumar@example.com'
        date='7 Apr 2026, 10:24 AM'
        {...props}
      />
    </PortalShell>
  );
}

export function MessageTemplatesSubmission() {
  return <TemplateDemo title='Submission confirmation' message={SUBMISSION} />;
}

export function MessageTemplatesStatus() {
  return <TemplateDemo title='Status update' message={STATUS} />;
}

export function MessageTemplatesAction() {
  return <TemplateDemo title='Action required' message={ACTION} />;
}

export function MessageTemplatesPlainText() {
  return <TemplateDemo title='Plain-text version' message={ACTION} defaultView='text' />;
}

export function MessageTemplatesSms() {
  return <TemplateDemo title='Action required SMS' message={ACTION} defaultView='sms' />;
}

export function MessageTemplatesHindi() {
  return <TemplateDemo title='Hindi message' message={HINDI} lang='hi' />;
}
