'use client';

import {
  NEXT_STEPS,
  stillOffline,
  saveAndExit,
  DESCRIPTION,
} from '@/components/blocks/submission-acknowledgement/data';
import { SubmissionAcknowledgement } from '@/components/blocks/submission-acknowledgement/submission-acknowledgement';

/** Confirms an application. Replace the sample data and handlers with your own. */
export default function Page() {
  return (
    <SubmissionAcknowledgement
      status='success'
      description={DESCRIPTION}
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
    />
  );
}
