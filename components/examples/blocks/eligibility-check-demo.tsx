'use client';

import { QUESTIONS, FACTS, checkAnswers } from '@/components/blocks/eligibility-check/data';
import {
  EligibilityCheck,
  type IEligibilityCheckProps,
  type TEligibilityAnswers,
} from '@/components/blocks/eligibility-check/eligibility-check';
import { Body1, Label1 } from '@/components/ui/typography';

export { default as EligibilityCheckStart } from '@/components/blocks/eligibility-check/page';

const ALL_YES: TEligibilityAnswers = {
  residency: 'yes',
  income: 'below-1',
  'household-head': 'yes',
  aadhaar: 'yes',
  previous: 'no',
};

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
