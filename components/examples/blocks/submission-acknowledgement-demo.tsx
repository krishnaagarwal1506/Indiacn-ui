'use client';

import {
  NEXT_STEPS,
  stillOffline,
  saveAndExit,
  DESCRIPTION,
} from '@/components/blocks/submission-acknowledgement/data';
import {
  type ISubmissionAcknowledgementProps,
  SubmissionAcknowledgement,
} from '@/components/blocks/submission-acknowledgement/submission-acknowledgement';

export { default as SubmissionAcknowledgementSuccess } from '@/components/blocks/submission-acknowledgement/page';

function IncomeCertificateResult(props: Partial<ISubmissionAcknowledgementProps>) {
  return (
    <SubmissionAcknowledgement
      status='success'
      reference='INC-2026-MH-04127'
      nextSteps={NEXT_STEPS}
      smsTo='+91 98765 XXXXX'
      emailTo='r****@gmail.com'
      servicesHref='#services'
      trackHref='#track'
      calendarHref='#calendar'
      acknowledgementHref='#acknowledgement'
      onRetry={stillOffline}
      onSaveDraft={saveAndExit}
      {...props}
    />
  );
}

export function SubmissionAcknowledgementFull() {
  return <IncomeCertificateResult description={DESCRIPTION} layout='full' />;
}

export function SubmissionAcknowledgementQueued() {
  return <IncomeCertificateResult status='queued' />;
}

export function SubmissionAcknowledgementError() {
  return <IncomeCertificateResult status='error' />;
}
