'use client';

import { useCallback, useState } from 'react';

import { PROGRESS, STATES, acceptForm } from '@/components/blocks/government-form/data';
import { GovernmentForm } from '@/components/blocks/government-form/government-form';
import { type TDraftStatus } from '@/components/ui/draft-status';

/** Personal details of an application. Replace the sample data and handlers with your own. */
export default function Page() {
  const [draftStatus, setDraftStatus] = useState<TDraftStatus>('saved');
  const handleSaveDraft = useCallback(() => setDraftStatus('success'), []);

  return (
    <GovernmentForm
      fullName='Ramesh Kumar'
      nameUpdateHref='https://uidai.gov.in/'
      states={STATES}
      progress={PROGRESS}
      backHref='#eligibility'
      dashboardHref='#dashboard'
      applicationHref='#application'
      successDescription='We will review it and contact you within 3 working days.'
      draftStatus={draftStatus}
      draftTime='3:14 PM'
      onSaveDraft={handleSaveDraft}
      onSubmit={acceptForm}
    />
  );
}
