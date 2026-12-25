'use client';

import { ArrowLeft, CalendarPlus, Download, Mail, Smartphone } from 'lucide-react';
import { useState } from 'react';

import { StepAlert } from '@/components/blocks/journey-progress/step-alert';
import {
  FlowActions,
  FlowHeader,
  FlowShell,
  type TFlowTone,
} from '@/components/blocks/portal-shell/flow-shell';
import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { useAction } from '@/components/blocks/portal-shell/use-action';
import { ReferenceCard } from '@/components/blocks/submission-acknowledgement/reference-card';
import { Button } from '@/components/ui/button';
import { Link } from '@/components/ui/link';
import { StatusPipeline, StatusPipelineStep } from '@/components/ui/status-pipeline';
import { Body2 } from '@/components/ui/typography';

import type { TStepFrame } from '@/components/blocks/journey-progress/journey-step';
import type { TActionResult } from '@/components/blocks/journey-progress/types';

/*
 * UX4G 3.4 Submission Acknowledgement: the result of sending an application, with the reference
 * number, what happens next, and a way to try again when it was queued or failed.
 */

type TSubmissionStatus = 'success' | 'queued' | 'error';

const STATUSES: Record<
  TSubmissionStatus,
  { tone: TFlowTone; title: string; description: string; next: string }
> = {
  success: {
    tone: 'success',
    title: 'Application submitted',
    description: 'Your application is now under review.',
    next: 'What happens next',
  },
  queued: {
    tone: 'pending',
    title: 'Application queued',
    description:
      'It has not been submitted yet. We will submit it when your connection is back. Your data is saved.',
    next: 'What happens after it is submitted',
  },
  error: {
    tone: 'error',
    title: 'Could not submit application',
    description: 'There was a network or server error. Your data is saved, so you can try again.',
    next: 'What happens after it is submitted',
  },
};

interface INextStep {
  title: string;
  /** How long it takes, or what to expect. */
  description?: string;
}

interface ISubmissionAcknowledgementProps extends TStepFrame {
  status: TSubmissionStatus;
  /** Where "Return to services" goes. */
  servicesHref: string;
  /** Application number. Shown when the application was submitted. */
  reference?: string;
  /** Replaces the default text, for example to name the service and the department. */
  description?: string;
  nextSteps?: INextStep[];
  /** Where the SMS went, already masked. */
  smsTo?: string;
  /** Where the email went, already masked. */
  emailTo?: string;
  trackHref?: string;
  /** A calendar file (.ics) with the due date. */
  calendarHref?: string;
  /** The acknowledgement as a PDF. */
  acknowledgementHref?: string;
  /** Submit again. Return a message if it failed, or change `status` when it worked. */
  onRetry?: () => TActionResult | Promise<TActionResult>;
  /** Keep the draft and leave. Return a message if it failed. */
  onSaveDraft?: () => TActionResult | Promise<TActionResult>;
  /** Moves focus to the heading. Set it when this replaces the form on the page. */
  focusOnMount?: boolean;
}

/** Confirms an application, or says why it is not in yet (UX4G Submission Acknowledgement). */
function SubmissionAcknowledgement({
  status,
  servicesHref,
  reference,
  description,
  nextSteps,
  smsTo,
  emailTo,
  trackHref,
  calendarHref,
  acknowledgementHref,
  onRetry,
  onSaveDraft,
  focusOnMount = false,
  ...frame
}: ISubmissionAcknowledgementProps) {
  const [firstStatus] = useState(status);
  const retry = useAction();
  const save = useAction();

  const text = STATUSES[status];
  const submitted = status === 'success';
  const error = submitted ? undefined : (retry.error ?? save.error);

  const handleRetry = () => {
    save.clearError();
    if (onRetry) void retry.run(onRetry);
  };
  const handleSave = () => void (onSaveDraft && save.run(onSaveDraft));

  return (
    <FlowShell {...frame}>
      <Link
        href={servicesHref}
        size='s'
        prefixIcon={<ArrowLeft aria-hidden />}
        className='mobile:min-h-11 w-fit'
      >
        Return to services
      </Link>
      {/* A new status is a new result, so its heading takes the focus. */}
      <FlowHeader
        key={status}
        tone={text.tone}
        title={text.title}
        description={description ?? text.description}
        focusOnMount={focusOnMount || status !== firstStatus}
      />
      {submitted && reference && <ReferenceCard reference={reference} />}
      {nextSteps && nextSteps.length > 0 && (
        <section className='flex flex-col gap-4'>
          <SectionTitle>{text.next}</SectionTitle>
          <StatusPipeline orientation='vertical' size='s' aria-label={text.next}>
            {nextSteps.map(step => (
              <StatusPipelineStep
                key={step.title}
                label={step.title}
                description={step.description}
              />
            ))}
          </StatusPipeline>
        </section>
      )}
      {submitted && (smsTo || emailTo) && (
        <ul className='m-0 flex list-none flex-col gap-2 p-0'>
          {smsTo && (
            <li className='flex items-center gap-2'>
              <Smartphone aria-hidden className='size-5 shrink-0 text-neutral-700' />
              <Body2 className='min-w-0 wrap-break-word text-neutral-700'>{`SMS sent to ${smsTo}`}</Body2>
            </li>
          )}
          {emailTo && (
            <li className='flex items-center gap-2'>
              <Mail aria-hidden className='size-5 shrink-0 text-neutral-700' />
              <Body2 className='min-w-0 wrap-break-word text-neutral-700'>{`Email sent to ${emailTo}`}</Body2>
            </li>
          )}
        </ul>
      )}
      {error && (
        <StepAlert
          status='error'
          title={retry.error ? 'Still could not submit' : 'Could not save the draft'}
        >
          {error}
        </StepAlert>
      )}
      {submitted ? (
        <>
          {(trackHref || calendarHref) && (
            <FlowActions>
              {trackHref && (
                <Button asChild size='l'>
                  <a href={trackHref}>Track my application</a>
                </Button>
              )}
              {calendarHref && (
                <Button
                  asChild
                  size='l'
                  variant='outline'
                  prefixIcon={<CalendarPlus aria-hidden />}
                >
                  <a href={calendarHref}>Add to calendar</a>
                </Button>
              )}
            </FlowActions>
          )}
          {acknowledgementHref && (
            <Button asChild size='l' variant='text' prefixIcon={<Download aria-hidden />}>
              <a href={acknowledgementHref}>Download acknowledgement (PDF)</a>
            </Button>
          )}
        </>
      ) : (
        (onRetry || onSaveDraft) && (
          <FlowActions>
            {onRetry && (
              <Button
                type='button'
                size='l'
                loading={retry.pending}
                disabled={save.pending}
                onClick={handleRetry}
              >
                {status === 'queued' ? 'Try submitting again' : 'Retry submission'}
              </Button>
            )}
            {onSaveDraft && (
              <Button
                type='button'
                size='l'
                variant='outline'
                loading={save.pending}
                disabled={retry.pending}
                onClick={handleSave}
              >
                Save draft and exit
              </Button>
            )}
          </FlowActions>
        )
      )}
    </FlowShell>
  );
}

export type { INextStep, ISubmissionAcknowledgementProps, TSubmissionStatus };
export { SubmissionAcknowledgement };
