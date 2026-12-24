'use client';

import {
  EligibilityCheck,
  type IEligibilityCheckProps,
  type IEligibilityQuestion,
  type IEligibilityResult,
  type TEligibilityAnswers,
} from '@/components/blocks/eligibility-check';
import { Body1, Label1 } from '@/components/ui/typography';

const QUESTIONS: IEligibilityQuestion[] = [
  {
    id: 'residency',
    title: 'Are you a resident of Maharashtra?',
    description: 'You must be a resident to apply for a state-issued income certificate.',
    options: [
      { value: 'yes', label: 'Yes', description: 'I am a resident of Maharashtra' },
      { value: 'no', label: 'No', description: 'I live in a different state' },
    ],
  },
  {
    id: 'income',
    title: 'What is your household annual income?',
    description: 'Include income from all earning members of your household.',
    options: [
      { value: 'below-1', label: 'Below ₹1 lakh', description: 'Less than ₹1,00,000 a year' },
      { value: '1-2', label: '₹1 lakh to ₹2 lakh', description: '₹1,00,000 to ₹2,00,000 a year' },
      { value: '2-5', label: '₹2 lakh to ₹5 lakh', description: '₹2,00,000 to ₹5,00,000 a year' },
      { value: 'above-5', label: 'Above ₹5 lakh', description: 'More than ₹5,00,000 a year' },
    ],
  },
  {
    id: 'household-head',
    title: 'Are you the head of the household?',
    description: 'The applicant should be the primary earning member.',
    options: [
      { value: 'yes', label: 'Yes', description: 'I am the head of the household' },
      { value: 'no', label: 'No', description: 'I am not the head of the household' },
    ],
  },
  {
    id: 'aadhaar',
    title: 'Do you have a valid Aadhaar card?',
    description: 'This service uses Aadhaar to verify your identity when you apply.',
    options: [
      { value: 'yes', label: 'Yes', description: 'I have a valid Aadhaar card' },
      { value: 'no', label: 'No', description: 'I do not have an Aadhaar card' },
      {
        value: 'pending',
        label: 'Applied and pending',
        description: 'I have applied and it is in process',
      },
    ],
  },
  {
    id: 'previous',
    title: 'Have you applied for this certificate in the last year?',
    options: [
      { value: 'no', label: "No, I haven't applied before", description: 'First-time applicant' },
      {
        value: 'expired',
        label: 'Yes, but it expired or was rejected',
        description: 'My earlier certificate or application is no longer valid',
      },
      {
        value: 'valid',
        label: 'Yes, I have a valid certificate',
        description: 'I hold a certificate that is still valid',
      },
    ],
  },
];

const FACTS = ['About 2 minutes to complete', 'No documents needed at this step'];

const ALL_YES: TEligibilityAnswers = {
  residency: 'yes',
  income: 'below-1',
  'household-head': 'yes',
  aadhaar: 'yes',
  previous: 'no',
};

/** Example rules. A real service checks the answers on its server. */
function checkAnswers(answers: TEligibilityAnswers): IEligibilityResult {
  const criteria: IEligibilityResult['criteria'] = [
    {
      label: 'Resident of Maharashtra',
      status: answers.residency === 'yes' ? 'met' : 'not-met',
    },
    {
      label: 'Income within the eligible range',
      status: answers.income === 'above-5' ? 'not-met' : 'met',
    },
    {
      label: 'Head of the household',
      status: answers['household-head'] === 'yes' ? 'met' : 'unconfirmed',
    },
    {
      label: 'Valid Aadhaar card',
      status:
        answers.aadhaar === 'yes'
          ? 'met'
          : answers.aadhaar === 'pending'
            ? 'unconfirmed'
            : 'not-met',
    },
    {
      label: 'No valid certificate already held',
      status: answers.previous === 'valid' ? 'not-met' : 'met',
    },
  ];
  const has = (status: string) => criteria.some(criterion => criterion.status === status);

  return {
    status: has('not-met') ? 'not-eligible' : has('unconfirmed') ? 'may-be-eligible' : 'eligible',
    criteria,
  };
}

function IncomeCertificateCheck(props: Partial<IEligibilityCheckProps>) {
  return (
    <EligibilityCheck
      serviceName='Income certificate'
      questions={QUESTIONS}
      facts={FACTS}
      onCheck={checkAnswers}
      applyHref='#apply'
      alternativesHref='#services'
      trackHref='#track'
      {...props}
    />
  );
}

export function EligibilityCheckStart() {
  return <IncomeCertificateCheck />;
}

export function EligibilityCheckColumn() {
  return (
    <IncomeCertificateCheck
      layout='column'
      aside={
        <div className='flex max-w-md flex-col gap-4'>
          <Label1 className='text-3xl leading-9 font-semibold'>Income certificate</Label1>
          <Body1>Find out if you qualify before you fill in the application.</Body1>
        </div>
      }
    />
  );
}

export function EligibilityCheckFull() {
  return <IncomeCertificateCheck layout='full' />;
}

export function EligibilityCheckResidency() {
  return <IncomeCertificateCheck initialStep={0} />;
}

export function EligibilityCheckIncome() {
  return <IncomeCertificateCheck initialStep={1} initialAnswers={ALL_YES} />;
}

export function EligibilityCheckHousehold() {
  return <IncomeCertificateCheck initialStep={2} initialAnswers={ALL_YES} />;
}

export function EligibilityCheckAadhaar() {
  return <IncomeCertificateCheck initialStep={3} initialAnswers={ALL_YES} />;
}

export function EligibilityCheckPrevious() {
  return <IncomeCertificateCheck initialStep={4} initialAnswers={ALL_YES} />;
}

export function EligibilityCheckEligible() {
  return <IncomeCertificateCheck initialStep='result' initialResult={checkAnswers(ALL_YES)} />;
}

export function EligibilityCheckNotEligible() {
  return (
    <IncomeCertificateCheck
      initialStep='result'
      initialResult={checkAnswers({ ...ALL_YES, income: 'above-5' })}
    />
  );
}

export function EligibilityCheckMayBeEligible() {
  return (
    <IncomeCertificateCheck
      initialStep='result'
      initialResult={checkAnswers({ ...ALL_YES, aadhaar: 'pending' })}
    />
  );
}
