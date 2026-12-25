'use client';

import { ChangeEvent, useCallback, useState } from 'react';

import { PageTitle, SectionTitle } from '@/components/blocks/portal-shell/titles';
import { DraftForm, type IDraftFormProps } from '@/components/blocks/save-resume/draft-form';
import {
  DraftLanding,
  type IDraftLandingProps,
} from '@/components/blocks/save-resume/draft-landing';
import {
  type IDraftSection,
  type IResumeApplicationProps,
  ResumeApplication,
} from '@/components/blocks/save-resume/resume-application';
import { useAutosave } from '@/components/blocks/save-resume/use-autosave';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Body2 } from '@/components/ui/typography';

const DRAFT = {
  title: 'Income certificate application',
  step: 'Step 3 of 4: Documents',
  lastSaved: '10 Apr 2026',
};

const SERVICES = [
  {
    title: 'Income certificate',
    description: 'Proof of annual income for schemes and admissions.',
  },
  { title: 'Domicile certificate', description: 'Proof that you live in the state.' },
  { title: 'Caste certificate', description: 'For SC, ST and OBC applicants.' },
];

/** An action that works. */
const succeed = () => undefined;
/** Leaves the form. */
const goBack = () => window.history.back();

function ServicesPage(props: Partial<IDraftLandingProps>) {
  return (
    <DraftLanding draft={DRAFT} resumeHref='#resume' onDiscard={succeed} {...props}>
      <PageTitle>Certificates</PageTitle>
      <ul className='mobile:grid-cols-1 m-0 grid list-none grid-cols-3 gap-4 p-0'>
        {SERVICES.map(({ title, description }) => (
          <li
            key={title}
            className='bg-neutral-0 flex flex-col gap-2 rounded-md border border-neutral-200 p-4'
          >
            <SectionTitle>{title}</SectionTitle>
            <Body2 className='text-neutral-700'>{description}</Body2>
          </li>
        ))}
      </ul>
    </DraftLanding>
  );
}

export function SaveResumeBanner() {
  return <ServicesPage />;
}

export function SaveResumeDiscard() {
  return <ServicesPage defaultDiscardOpen />;
}

const SECTIONS: IDraftSection[] = [
  { title: 'Eligibility check', status: 'completed' },
  { title: 'Personal information', status: 'completed' },
  { title: 'Upload documents', status: 'not-started' },
  { title: 'Submit', status: 'not-started' },
];
const INCOMPLETE_SECTIONS: IDraftSection[] = SECTIONS.map(section =>
  section.title === 'Personal information' ? { ...section, status: 'incomplete' } : section,
);

function ResumePage(props: Partial<IResumeApplicationProps>) {
  return (
    <ResumeApplication
      sections={SECTIONS}
      description='Income certificate. Started on 10 Apr 2026.'
      lastSaved='10 Apr 2026 at 3:12 PM'
      continueHref='#documents'
      beginningHref='#eligibility'
      onStartFresh={succeed}
      {...props}
    />
  );
}

export function SaveResumeResume() {
  return <ResumePage />;
}

export function SaveResumeFull() {
  return <ResumePage layout='full' />;
}

export function SaveResumeIncomplete() {
  return <ResumePage sections={INCOMPLETE_SECTIONS} continueHref='#personal' />;
}

const PROGRESS = { steps: ['Eligibility', 'Personal', 'Documents', 'Submit'], current: 1 };
const ANSWERS = { fullName: 'Ramesh Kumar', birthDate: '', mobile: '' };
const EXPIRY = { message: 'Your draft expires in 5 days', date: '16 Apr' };

/** Stands in for the request that stores the draft. */
const saveAnswers = () => Promise.resolve();

function PersonalSection(props: Partial<IDraftFormProps>) {
  const [answers, setAnswers] = useState(ANSWERS);
  const { status, time, dirty, save } = useAutosave({
    value: answers,
    onSave: saveAnswers,
    initialTime: '3:14 PM',
  });

  const handleChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setAnswers(current => ({ ...current, [name]: value }));
  }, []);
  const handleSaveDraft = useCallback(async () => {
    if (!(await save())) return 'Check your connection and try again.';
  }, [save]);

  return (
    <DraftForm
      progress={PROGRESS}
      title='Personal information'
      description='Enter your details. We use them to verify your application.'
      dirty={dirty}
      draftStatus={status}
      draftTime={time}
      onSaveDraft={handleSaveDraft}
      onContinue={handleSaveDraft}
      onLeave={goBack}
      {...props}
    >
      <FormField label='Full name'>
        <Input
          name='fullName'
          autoComplete='name'
          value={answers.fullName}
          onChange={handleChange}
        />
      </FormField>
      <FormField label='Date of birth'>
        <Input
          name='birthDate'
          type='date'
          autoComplete='bday'
          value={answers.birthDate}
          onChange={handleChange}
        />
      </FormField>
      <FormField label='Mobile number' helpText='Ten digits, without +91.'>
        <Input
          name='mobile'
          type='tel'
          autoComplete='tel-national'
          value={answers.mobile}
          onChange={handleChange}
        />
      </FormField>
    </DraftForm>
  );
}

export function SaveResumeAutosave() {
  return <PersonalSection />;
}

export function SaveResumeExpiry() {
  return <PersonalSection expiry={EXPIRY} draftStatus={undefined} />;
}

export function SaveResumeUnsaved() {
  return <PersonalSection defaultLeaveOpen />;
}
