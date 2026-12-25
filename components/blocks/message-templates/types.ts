type TMessageStepStatus = 'completed' | 'active' | 'pending';

interface IMessageStep {
  title: string;
  /** Date or condition, such as "Expected by 20 Apr 2026" or "After approval". */
  date: string;
  status?: TMessageStepStatus;
  description?: string;
}

interface IMessage {
  subject: string;
  /** Complete HTML document for the email. */
  html: string;
  /** Plain-text part of the same email. */
  text: string;
  sms: string;
}

interface IApplicationMessage {
  recipientName: string;
  /** Such as "Income Certificate". */
  serviceName: string;
  reference: string;
  department: { name: string; government: string };
  /** Page for this application. Must be https. */
  url: string;
  steps?: IMessageStep[];
}

export type { IApplicationMessage, IMessage, IMessageStep, TMessageStepStatus };
