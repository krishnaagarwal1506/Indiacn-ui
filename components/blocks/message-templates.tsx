/*
 * No 'use client' here on purpose: the functions run on the server, where the messages are
 * sent from. Under that directive a server could not call them.
 */
import { ReactNode } from 'react';

import { SectionTitle } from '@/components/blocks/portal-shell';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Body2 } from '@/components/ui/typography';

/*
 * Literal colours, only in this file: mail clients drop CSS variables and most of them drop
 * <style>, so every colour has to be written into the markup. The values are the light theme's
 * tokens in app/globals.css; change both together. The email declares itself light only, as
 * clients that recolour for dark mode do it in their own way.
 */
const EMAIL_COLORS = {
  page: '#fafafa', // neutral-50
  surface: '#ffffff', // neutral-0
  text: '#171717', // neutral-900
  secondary: '#404040', // neutral-700
  border: '#d9d9d9', // neutral-300
  primary: '#4a2bc2', // primary-600
  onPrimary: '#fafafa', // primary-foreground
  primarySoft: '#f2efff', // primary-50
  errorSoft: '#ffecee', // error-100
  errorText: '#8a1a16', // error-800
  success: '#128937', // success-600
} as const;

const EMAIL_FONT = "font-family:'Noto Sans',Arial,sans-serif";

const HTML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Escapes text for use in HTML content and in quoted attributes. */
function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, character => HTML_ENTITIES[character]);
}

/**
 * Puts a value on one line. A line break in a name could otherwise add a header to the email or
 * a line of its own to the text, and direction overrides can make text read as something else.
 */
function toLine(value: string) {
  return value
    .replace(/[\p{Cc}\u2028\u2029\u202a-\u202e\u2066-\u2069]+/gu, ' ')
    .replace(/ {2,}/g, ' ')
    .trim();
}

/** The link in its normal form. Throws unless it is an https address with no sign-in details. */
function requireHttpsUrl(href: string) {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    throw new Error('Message link must be a full https:// address');
  }
  if (url.protocol !== 'https:' || url.username || url.password) {
    throw new Error('Message link must be a full https:// address');
  }
  return url.href;
}

type TMessageStepStatus = 'completed' | 'active' | 'pending';

interface IMessageStep {
  title: string;
  /** Date or condition, such as "Expected by 20 Apr 2026" or "After approval". */
  date: string;
  status?: TMessageStepStatus;
  description?: string;
}

interface IMessageLink {
  /** What the link does, such as "Track your application". */
  label: string;
  /** Must be https. Anything else throws. */
  href: string;
}

interface IMessageContent {
  subject: string;
  /** Such as "Dear Ramesh Kumar,". */
  greeting: string;
  paragraphs: string[];
  details: { label: string; value: string }[];
  department: { name: string; government: string };
  link: IMessageLink;
  /** The SMS, without the link, which is added at the end. Put what to do first. */
  sms: string;
  /** Language of the text, as a BCP 47 tag such as `hi`. */
  lang?: string;
  dir?: 'ltr' | 'rtl';
  /** Red line above the message, for a deadline. */
  banner?: string;
  next?: { title: string; description?: string; steps: IMessageStep[] };
  /** Words for the state of a step. Translate them with the rest. */
  stepLabels?: Record<TMessageStepStatus, string>;
}

interface IMessage {
  subject: string;
  /** Complete HTML document for the email. */
  html: string;
  /** Plain-text part of the same email. */
  text: string;
  sms: string;
}

const STEP_LABELS: Record<TMessageStepStatus, string> = {
  completed: 'Completed',
  active: 'Current step',
  pending: 'Not started',
};

const STEP_COLORS: Record<TMessageStepStatus, string> = {
  completed: EMAIL_COLORS.success,
  active: EMAIL_COLORS.primary,
  pending: EMAIL_COLORS.border,
};

const TABLE = 'role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"';

/** Inline style of a run of text. */
const textStyle = (size: number, lineHeight: number, color: string, bold = false) =>
  `margin:0;${EMAIL_FONT};font-size:${size}px;line-height:${lineHeight}px;color:${color};font-weight:${bold ? 700 : 400}`;

/** Every string in the content on one line, and the link checked. */
function cleanContent(content: IMessageContent) {
  const { next, stepLabels = STEP_LABELS } = content;

  return {
    lang: toLine(content.lang ?? 'en'),
    dir: content.dir === 'rtl' ? 'rtl' : 'ltr',
    subject: toLine(content.subject),
    greeting: toLine(content.greeting),
    paragraphs: content.paragraphs.map(toLine),
    details: content.details.map(({ label, value }) => ({
      label: toLine(label),
      value: toLine(value),
    })),
    department: {
      name: toLine(content.department.name),
      government: toLine(content.department.government),
    },
    link: { label: toLine(content.link.label), href: requireHttpsUrl(content.link.href) },
    sms: toLine(content.sms),
    banner: toLine(content.banner ?? ''),
    next: next && {
      title: toLine(next.title),
      description: toLine(next.description ?? ''),
      steps: next.steps.map(({ title, date, status = 'pending', description = '' }) => ({
        title: toLine(title),
        date: toLine(date),
        description: toLine(description),
        color: STEP_COLORS[status],
        state: toLine(stepLabels[status]),
      })),
    },
  };
}

type TCleanContent = ReturnType<typeof cleanContent>;

/** The rows under "What happens next". Each step says its state in words. */
function renderSteps(next: NonNullable<TCleanContent['next']>) {
  const rows = next.steps
    .map(
      step => `<tr><td style="padding:0 0 12px">
<table ${TABLE}><tr><td style="padding:12px 16px;border:1px solid ${EMAIL_COLORS.border};border-left:4px solid ${step.color}">
<p style="${textStyle(12, 16, EMAIL_COLORS.secondary)}">${escapeHtml(step.state)} &middot; ${escapeHtml(step.date)}</p>
<p style="${textStyle(16, 24, EMAIL_COLORS.text, true)}">${escapeHtml(step.title)}</p>
${step.description && `<p style="${textStyle(14, 20, EMAIL_COLORS.secondary)}">${escapeHtml(step.description)}</p>`}
</td></tr></table></td></tr>`,
    )
    .join('\n');

  return `<h2 style="${textStyle(16, 24, EMAIL_COLORS.text, true)}">${escapeHtml(next.title)}</h2>
${next.description && `<p style="${textStyle(14, 20, EMAIL_COLORS.secondary)}">${escapeHtml(next.description)}</p>`}
<table ${TABLE} style="margin:12px 0"><tbody>${rows}</tbody></table>`;
}

/** The email as an HTML document: tables, inline styles and no images or scripts. */
function renderHtml(content: TCleanContent) {
  const { lang, dir, subject, greeting, paragraphs, details, department, link, banner, next } =
    content;
  const paragraph = (value: string) =>
    `<p style="${textStyle(16, 24, EMAIL_COLORS.text)};padding:0 0 16px">${escapeHtml(value)}</p>`;
  const detailRows = details
    .map(
      ({ label, value }) => `<tr>
<th scope="row" align="${dir === 'rtl' ? 'right' : 'left'}" valign="top" width="45%" style="${textStyle(14, 20, EMAIL_COLORS.secondary)};padding:6px 16px">${escapeHtml(label)}</th>
<td valign="top" style="${textStyle(14, 20, EMAIL_COLORS.text)};padding:6px 16px">${escapeHtml(value)}</td>
</tr>`,
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="${escapeHtml(lang)}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:${EMAIL_COLORS.page}">
<table ${TABLE} bgcolor="${EMAIL_COLORS.page}"><tr><td align="center" style="padding:24px 12px">
<table ${TABLE} bgcolor="${EMAIL_COLORS.surface}" style="max-width:600px;border:1px solid ${EMAIL_COLORS.border};background-color:${EMAIL_COLORS.surface}">
${banner && `<tr><td bgcolor="${EMAIL_COLORS.errorSoft}" style="padding:12px 20px;background-color:${EMAIL_COLORS.errorSoft}"><p style="${textStyle(16, 20, EMAIL_COLORS.errorText, true)}">${escapeHtml(banner)}</p></td></tr>`}
<tr><td bgcolor="${EMAIL_COLORS.primarySoft}" style="padding:16px 20px;background-color:${EMAIL_COLORS.primarySoft}">
<p style="${textStyle(16, 24, EMAIL_COLORS.primary, true)}">${escapeHtml(department.name)}</p>
<p style="${textStyle(14, 20, EMAIL_COLORS.primary)}">${escapeHtml(department.government)}</p>
</td></tr>
<tr><td align="${dir === 'rtl' ? 'right' : 'left'}" style="padding:20px">
<h1 style="${textStyle(20, 28, EMAIL_COLORS.text, true)};padding:0 0 16px">${escapeHtml(subject)}</h1>
${[greeting, ...paragraphs].map(paragraph).join('\n')}
<table width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${EMAIL_COLORS.primarySoft}" style="margin:0 0 20px;background-color:${EMAIL_COLORS.primarySoft}"><tbody>
${detailRows}
</tbody></table>
${next ? renderSteps(next) : ''}
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${EMAIL_COLORS.primary}" style="border-radius:8px;background-color:${EMAIL_COLORS.primary}">
<a href="${escapeHtml(link.href)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:12px 20px;${EMAIL_FONT};font-size:16px;line-height:20px;font-weight:700;color:${EMAIL_COLORS.onPrimary};text-decoration:none">${escapeHtml(link.label)}</a>
</td></tr></table>
</td></tr>
</table>
</td></tr></table>
</body>
</html>`;
}

/** The plain-text part, for clients that do not show HTML and for people who prefer it. */
function renderText({
  subject,
  greeting,
  paragraphs,
  details,
  department,
  link,
  banner,
  next,
}: TCleanContent) {
  const blocks = [
    subject,
    banner,
    greeting,
    ...paragraphs,
    details.map(({ label, value }) => `${label}: ${value}`).join('\n'),
    next && [next.title, next.description].filter(Boolean).join('\n'),
    next?.steps
      .map(({ title, date, state, description }, index) =>
        [`${index + 1}. ${title} (${state}): ${date}`, description && `   ${description}`]
          .filter(Boolean)
          .join('\n'),
      )
      .join('\n'),
    `${link.label}: ${link.href}`,
    `${department.name}\n${department.government}`,
  ];
  return blocks.filter(Boolean).join('\n\n');
}

/**
 * Builds the email and SMS from your own wording. Use it for other languages and other messages.
 * Every value is escaped, and a link that is not https throws.
 */
function createMessage(content: IMessageContent): IMessage {
  const clean = cleanContent(content);

  return {
    subject: clean.subject,
    html: renderHtml(clean),
    text: renderText(clean),
    sms: `${clean.sms} ${clean.link.label}: ${clean.link.href}`,
  };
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

interface IMessagePreviewProps {
  message: IMessage;
  from: string;
  to: string;
  date: string;
  /** Tab shown first. */
  defaultView?: 'email' | 'text' | 'sms';
  /** Language of the message, when it is not the language of the page. */
  lang?: string;
}

/** One line of the email's header. */
function MetaLine({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Body2 className='m-0 break-words text-neutral-700'>
      {label}: {children}
    </Body2>
  );
}

/** Shows staff what a message looks like: the email in a sandboxed frame, its text part and the SMS. */
function MessagePreview({
  message,
  from,
  to,
  date,
  defaultView = 'email',
  lang,
}: IMessagePreviewProps) {
  return (
    <div className='bg-neutral-0 shadow-l2 mx-auto w-full max-w-[45rem] overflow-hidden rounded-xl'>
      <div className='flex flex-col gap-2 border-b border-neutral-300 p-5'>
        <SectionTitle lang={lang} className='break-words'>
          {message.subject}
        </SectionTitle>
        <div>
          <MetaLine label='From'>{from}</MetaLine>
          <MetaLine label='To'>{to}</MetaLine>
          <MetaLine label='Date'>{date}</MetaLine>
        </div>
      </div>
      <Tabs defaultValue={defaultView}>
        <TabsList aria-label='Message format' className='mobile:px-1 px-5'>
          <TabsTrigger value='email' className='mobile:h-11'>
            Email
          </TabsTrigger>
          <TabsTrigger value='text' className='mobile:h-11'>
            Plain text
          </TabsTrigger>
          <TabsTrigger value='sms' className='mobile:h-11'>
            SMS
          </TabsTrigger>
        </TabsList>
        <TabsContent value='email' className='p-0'>
          {/* An empty sandbox: no scripts, forms, pop-ups or access to this page. */}
          <iframe
            sandbox=''
            srcDoc={message.html}
            title={`Email preview: ${message.subject}`}
            className='block h-[46rem] w-full border-0'
          />
        </TabsContent>
        <TabsContent value='text' className='p-5'>
          <div lang={lang} className='text-neutral text-sm/6 break-words whitespace-pre-wrap'>
            {message.text}
          </div>
        </TabsContent>
        <TabsContent value='sms' className='flex flex-col items-start gap-2 p-5'>
          <div
            lang={lang}
            className='text-neutral max-w-[min(28rem,100%)] rounded-xl bg-neutral-100 px-4 py-3 text-base/6 wrap-anywhere'
          >
            {message.sms}
          </div>
          <Body2 className='m-0 text-neutral-700'>{message.sms.length} characters</Body2>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export type {
  IActionMessage,
  IApplicationMessage,
  IMessage,
  IMessageContent,
  IMessagePreviewProps,
  IMessageStep,
  IStatusMessage,
  ISubmissionMessage,
  TMessageStepStatus,
};
export {
  createActionMessage,
  createMessage,
  createStatusMessage,
  createSubmissionMessage,
  MessagePreview,
};
