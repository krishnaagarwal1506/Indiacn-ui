'use client';

import {
  type INextStep,
  type ISubmissionAcknowledgementProps,
  SubmissionAcknowledgement,
} from '@/components/blocks/submission-acknowledgement';

const NEXT_STEPS: INextStep[] = [
  { title: 'Document verification', description: '3 to 5 working days' },
  { title: 'Field inspection, if required', description: 'An inspector will contact you' },
  { title: 'Certificate issued', description: 'Within 30 days, the legal time limit' },
];

/** A retry that fails again. */
const stillOffline = () => 'The connection is still down. Your data is saved.';
/** Leaves once the draft is saved. */
const saveAndExit = () => window.location.assign('#services');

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

const DESCRIPTION =
  'Your income certificate application is now under review by the Revenue Department.';

export function SubmissionAcknowledgementSuccess() {
  return <IncomeCertificateResult description={DESCRIPTION} />;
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
