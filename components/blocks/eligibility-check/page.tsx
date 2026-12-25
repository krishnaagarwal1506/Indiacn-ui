'use client';

import { QUESTIONS, FACTS, checkAnswers } from '@/components/blocks/eligibility-check/data';
import { EligibilityCheck } from '@/components/blocks/eligibility-check/eligibility-check';

/** Check whether someone can apply. Replace the sample data and handlers with your own. */
export default function Page() {
  return (
    <EligibilityCheck
      serviceName='Income certificate'
      questions={QUESTIONS}
      facts={FACTS}
      onCheck={checkAnswers}
      applyHref='#apply'
      alternativesHref='#services'
      trackHref='#track'
    />
  );
}
