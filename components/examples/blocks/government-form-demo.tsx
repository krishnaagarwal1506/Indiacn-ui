'use client';

import { useCallback, useState } from 'react';

import {
  GovernmentForm,
  type IGovernmentFormProps,
  type TGovernmentFormField,
} from '@/components/blocks/government-form';
import { Body1, Label1 } from '@/components/ui/typography';

import type { TDraftStatus } from '@/components/ui/draft-status';

const PROGRESS = { steps: ['Eligibility', 'Personal', 'Documents', 'Submit'], current: 1 };
const STATES = ['Karnataka', 'Maharashtra', 'Tamil Nadu'];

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

/** Accepts every form. A real app sends the answers to its server. */
const acceptForm = () => undefined;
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

export function GovernmentFormDefault() {
  return <PersonalInformation />;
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
