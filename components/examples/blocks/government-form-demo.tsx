'use client';

import { useCallback, useState } from 'react';

import { PROGRESS, STATES, acceptForm } from '@/components/blocks/government-form/data';
import {
  GovernmentForm,
  type IGovernmentFormProps,
} from '@/components/blocks/government-form/government-form';
import { type TGovernmentFormField } from '@/components/blocks/government-form/types';
import { type TDraftStatus } from '@/components/ui/draft-status';
import { Body1, Label1 } from '@/components/ui/typography';

export { default as GovernmentFormDefault } from '@/components/blocks/government-form/page';

const DRAFT = {
  mobile: '9876543210',
  email: 'ramesh@example.com',
  aadhaar: '234567890124',
  state: 'Maharashtra',
  maritalStatus: 'married',
  income: 3.2,
  confirmed: true,
  termsAccepted: true,
};

const EMAIL_TOUCHED: TGovernmentFormField[] = ['email'];

/** Fails every form, to show the message. */
const failForm = () => 'The server did not respond. Try again in a few minutes.';

function PersonalInformation(props: Partial<IGovernmentFormProps>) {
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
      {...props}
    />
  );
}

export function GovernmentFormColumn() {
  return (
    <PersonalInformation
      layout='column'
      aside={
        <div className='flex max-w-md flex-col gap-4'>
          <Label1 className='text-3xl leading-9 font-semibold'>Income certificate</Label1>
          <Body1>Keep your Aadhaar number and mobile phone with you.</Body1>
        </div>
      }
    />
  );
}

export function GovernmentFormFull() {
  return <PersonalInformation layout='full' />;
}

export function GovernmentFormInlineError() {
  return (
    <PersonalInformation
      initialValues={{ ...DRAFT, email: 'ramesh@example', termsAccepted: false }}
      initialTouched={EMAIL_TOUCHED}
    />
  );
}

export function GovernmentFormErrorSummary() {
  return (
    <PersonalInformation
      initialStep='errors'
      initialValues={{ ...DRAFT, mobile: '98765', email: 'ramesh@example', aadhaar: '1234' }}
    />
  );
}

export function GovernmentFormSubmissionError() {
  return (
    <PersonalInformation initialValues={DRAFT} initialError={failForm()} onSubmit={failForm} />
  );
}

export function GovernmentFormSuccess() {
  return <PersonalInformation initialStep='success' />;
}
