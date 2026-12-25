'use client';

import { Check, Clock, FileText, LoaderCircle, X } from 'lucide-react';

import {
  type IInlineFrameProps,
  InlineFrame,
} from '@/components/blocks/inline-feedback/inline-frame';
import { FlowActions } from '@/components/blocks/portal-shell/flow-shell';
import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tag } from '@/components/ui/tag';
import { Body2, Label1 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

type TDocumentCheckStatus = 'waiting' | 'checking' | 'passed' | 'failed';

interface IDocumentCheck {
  id: string;
  label: string;
  status: TDocumentCheckStatus;
  /** When it finished. */
  date?: string;
  /** Why it failed, and what to do. */
  message?: string;
}

const CHECK_STYLES = {
  waiting: {
    text: 'Waiting',
    color: 'neutral',
    disc: 'bg-neutral-subtle text-neutral',
    Icon: Clock,
  },
  checking: {
    text: 'Checking',
    color: 'primary',
    disc: 'bg-primary-50 text-primary-800',
    Icon: LoaderCircle,
  },
  passed: {
    text: 'Passed',
    color: 'success',
    disc: 'bg-success text-success-foreground',
    Icon: Check,
  },
  failed: { text: 'Failed', color: 'error', disc: 'bg-error text-error-foreground', Icon: X },
} as const;

/** One check with its result. */
function DocumentCheckRow({ check: { label, status, date, message } }: { check: IDocumentCheck }) {
  const { text, color, disc, Icon } = CHECK_STYLES[status];

  return (
    <li className='flex items-start gap-3 py-3'>
      <div
        aria-hidden
        className={cn('flex size-8 shrink-0 items-center justify-center rounded-full', disc)}
      >
        <Icon className={cn('size-4', status === 'checking' && 'motion-safe:animate-spin')} />
      </div>
      <div className='flex min-w-0 flex-1 flex-col gap-1'>
        <Label1 className='text-neutral'>{label}</Label1>
        {date && <Body2 className='text-neutral-700'>{date}</Body2>}
        {message && <Body2 className='text-error-text'>{message}</Body2>}
      </div>
      <Tag color={color}>{text}</Tag>
    </li>
  );
}

interface IDocumentVerificationProps extends IInlineFrameProps {
  documentName: string;
  /** Checks in order. Update them as the server reports each result. */
  checks: IDocumentCheck[];
  /** Type and size, such as `PDF, 1.2 MB`. */
  documentNote?: string;
  /** Page that tracks the application. */
  trackHref?: string;
  /** Page where the document can be uploaded again. Shown when a check fails. */
  uploadHref?: string;
}

/** Live checks of an uploaded document. */
function DocumentVerification({
  documentName,
  checks,
  documentNote,
  trackHref,
  uploadHref,
  ...frame
}: IDocumentVerificationProps) {
  const done = checks.filter(({ status }) => status === 'passed' || status === 'failed').length;
  const failed = checks.some(({ status }) => status === 'failed');
  // The list can be empty while it loads.
  const finished = checks.length > 0 && done === checks.length;
  const summary = failed
    ? ({ text: 'Action needed', color: 'error' } as const)
    : finished
      ? ({ text: 'Verified', color: 'success' } as const)
      : ({ text: 'Verifying', color: 'primary' } as const);

  return (
    <InlineFrame
      title={`Verification of your ${documentName}`}
      description={
        finished
          ? 'All checks are finished.'
          : 'We are checking your document. Each step below updates when it is done. Keep this page open until all checks finish.'
      }
      {...frame}
    >
      <section className='flex flex-col gap-4 rounded-lg border border-neutral-200 p-4'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <div className='flex min-w-0 items-center gap-3'>
            <FileText aria-hidden className='text-primary size-6 shrink-0' />
            <div className='flex min-w-0 flex-col'>
              <SectionTitle className='text-base first-letter:uppercase'>
                {documentName}
              </SectionTitle>
              {documentNote && <Body2 className='text-neutral-700'>{documentNote}</Body2>}
            </div>
          </div>
          <Tag variant='filled' color={summary.color}>
            {summary.text}
          </Tag>
        </div>
        <div className='flex flex-col gap-2'>
          <Progress
            value={done}
            max={checks.length || 1}
            aria-label={`${documentName} verification`}
            aria-valuetext={`${done} of ${checks.length} checks finished`}
          />
          <Body2 role='status' className='text-neutral-700'>
            {done} of {checks.length} checks finished
            {failed && '. A check has failed.'}
          </Body2>
        </div>
        <ul role='list' className='flex flex-col divide-y divide-neutral-200'>
          {checks.map(check => (
            <DocumentCheckRow key={check.id} check={check} />
          ))}
        </ul>
      </section>
      {(trackHref || (failed && uploadHref)) && (
        <FlowActions>
          {failed && uploadHref && (
            <Button asChild>
              <a href={uploadHref}>Upload again</a>
            </Button>
          )}
          {trackHref && (
            <Button asChild variant={failed && uploadHref ? 'outline' : 'filled'}>
              <a href={trackHref}>Track status</a>
            </Button>
          )}
        </FlowActions>
      )}
    </InlineFrame>
  );
}

export type { IDocumentCheck, TDocumentCheckStatus };
export { DocumentVerification };
