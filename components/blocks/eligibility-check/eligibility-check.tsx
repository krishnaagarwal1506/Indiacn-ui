'use client';

import { ArrowRight, Check, CircleCheck, CircleHelp, X } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';

import { QuestionStep } from '@/components/blocks/eligibility-check/question-step';
import {
  FlowActions,
  FlowHeader,
  FlowShell,
  type TFlowTone,
} from '@/components/blocks/portal-shell/flow-shell';
import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { useAction } from '@/components/blocks/portal-shell/use-action';
import { Button } from '@/components/ui/button';
import { Link } from '@/components/ui/link';
import { Tag } from '@/components/ui/tag';
import { Body2, Label1 } from '@/components/ui/typography';

import type { IEligibilityQuestion } from '@/components/blocks/eligibility-check/types';
import type { TStepFrame } from '@/components/blocks/journey-progress/journey-step';

type TEligibilityAnswers = Record<string, string>;

type TEligibilityStatus = 'eligible' | 'not-eligible' | 'may-be-eligible';

type TCriterionStatus = 'met' | 'not-met' | 'unconfirmed';

interface IEligibilityCriterion {
  label: string;
  status: TCriterionStatus;
}

interface IEligibilityResult {
  status: TEligibilityStatus;
  criteria: IEligibilityCriterion[];
  /** Replaces the default text under the result. */
  description?: string;
}

const RESULTS: Record<TEligibilityStatus, { tone: TFlowTone; title: string; description: string }> =
  {
    eligible: {
      tone: 'success',
      title: "You're eligible",
      description: 'All criteria have been met. You can now apply for this service.',
    },
    'not-eligible': {
      tone: 'error',
      title: 'Not eligible',
      description: 'You do not meet all the criteria for this service at this time.',
    },
    'may-be-eligible': {
      tone: 'warning',
      title: 'You may be eligible',
      description:
        'We could not confirm one or more criteria automatically. An officer will review them.',
    },
  };

const CRITERIA = {
  met: { color: 'success', label: 'Met', Icon: Check },
  'not-met': { color: 'error', label: 'Not met', Icon: X },
  unconfirmed: { color: 'warning', label: 'Not confirmed', Icon: CircleHelp },
} as const;

const NO_ANSWERS: TEligibilityAnswers = {};

const NO_FACTS: string[] = [];

interface IEligibilityCheckProps extends TStepFrame {
  /** Name of the service, such as "Income certificate". */
  serviceName: string;
  questions: IEligibilityQuestion[];
  /** Applies the rules to the answers. Return a string to show it as an error. */
  onCheck: (
    answers: TEligibilityAnswers,
  ) => IEligibilityResult | string | Promise<IEligibilityResult | string>;
  /** Where the application starts. */
  applyHref: string;
  /** Other services, for people who are not eligible. */
  alternativesHref: string;
  /** Adds "Track your application" to the start screen. */
  trackHref?: string;
  /** What to expect, such as "About 2 minutes". The number of questions is added first. */
  facts?: string[];
  /** Screen to open: the start, a question by its position from 0, or the result. */
  initialStep?: 'start' | 'result' | number;
  initialAnswers?: TEligibilityAnswers;
  /** Needed when `initialStep` is `result`. */
  initialResult?: IEligibilityResult;
}

/** Asks a few questions and says whether someone can apply (UX4G Check Eligibility). */
function EligibilityCheck({
  serviceName,
  questions,
  onCheck,
  applyHref,
  alternativesHref,
  trackHref,
  facts = NO_FACTS,
  initialStep = 'start',
  initialAnswers = NO_ANSWERS,
  initialResult,
  ...frame
}: IEligibilityCheckProps) {
  const [step, setStep] = useState(initialStep);
  const [answers, setAnswers] = useState(initialAnswers);
  const [result, setResult] = useState(initialResult);
  // The first screen leaves focus alone; every later one takes it.
  const [moved, setMoved] = useState(false);
  const { pending, error, run } = useAction();

  const goTo = useCallback((next: 'start' | 'result' | number) => {
    setMoved(true);
    setStep(next);
  }, []);

  const allFacts = useMemo(
    () => [`${questions.length} ${questions.length === 1 ? 'question' : 'questions'}`, ...facts],
    [questions.length, facts],
  );

  const handleStart = () => goTo(0);

  const handleRestart = () => {
    setAnswers(NO_ANSWERS);
    setResult(undefined);
    goTo('start');
  };

  if (step === 'result' && result) {
    const { tone, title, description } = RESULTS[result.status];
    const notEligible = result.status === 'not-eligible';

    return (
      <FlowShell {...frame}>
        <FlowHeader
          key='result'
          tone={tone}
          title={title}
          description={result.description ?? description}
          focusOnMount={moved}
        />
        <section className='flex flex-col gap-3'>
          <SectionTitle>Eligibility criteria</SectionTitle>
          <ul className='m-0 flex list-none flex-col p-0'>
            {result.criteria.map(({ label, status }) => {
              const { color, label: statusLabel, Icon } = CRITERIA[status];
              return (
                <li
                  key={label}
                  className='flex items-center justify-between gap-4 border-b border-neutral-100 py-3 last:border-b-0'
                >
                  <Body2 className='text-neutral min-w-0'>{label}</Body2>
                  <Tag color={color} className='shrink-0'>
                    <Icon aria-hidden />
                    {statusLabel}
                  </Tag>
                </li>
              );
            })}
          </ul>
        </section>
        <FlowActions>
          <Button asChild size='l'>
            <a href={notEligible ? alternativesHref : applyHref}>
              {notEligible
                ? 'Explore alternatives'
                : result.status === 'eligible'
                  ? 'Apply now'
                  : 'Proceed to apply'}
            </a>
          </Button>
          <Button type='button' size='l' variant='outline' color='neutral' onClick={handleRestart}>
            Check again
          </Button>
        </FlowActions>
      </FlowShell>
    );
  }

  const question = typeof step === 'number' ? questions[step] : undefined;
  if (typeof step === 'number' && question) {
    const handleAnswer = (value: string) =>
      setAnswers(current => ({ ...current, [question.id]: value }));
    const handleBack = () => goTo(step === 0 ? 'start' : step - 1);
    const handleContinue = async () => {
      if (step + 1 < questions.length) {
        goTo(step + 1);
        return;
      }
      await run(async () => {
        const outcome = await onCheck(answers);
        if (typeof outcome === 'string') return outcome;
        setResult(outcome);
        goTo('result');
      });
    };

    return (
      <FlowShell {...frame}>
        <QuestionStep
          key={question.id}
          question={question}
          index={step}
          total={questions.length}
          answer={answers[question.id]}
          pending={pending}
          error={step + 1 === questions.length ? error : undefined}
          focusOnMount={moved}
          onAnswer={handleAnswer}
          onBack={handleBack}
          onContinue={handleContinue}
        />
      </FlowShell>
    );
  }

  return (
    <FlowShell {...frame}>
      <div className='flex flex-col gap-2'>
        <Label1 className='text-primary font-semibold'>{serviceName}</Label1>
        <FlowHeader
          key='start'
          title='Check eligibility'
          description='Answer a few quick questions to see if you qualify.'
          focusOnMount={moved}
        />
      </div>
      <ul className='m-0 flex list-none flex-col gap-3 p-0'>
        {allFacts.map(fact => (
          <li key={fact} className='flex items-center gap-2'>
            <CircleCheck aria-hidden className='text-success-icon size-5 shrink-0' />
            <Body2 className='text-neutral-700'>{fact}</Body2>
          </li>
        ))}
      </ul>
      <div className='flex flex-col gap-3'>
        <Button type='button' size='l' onClick={handleStart}>
          Start eligibility check
        </Button>
        <Button asChild size='l' variant='text'>
          <a href={applyHref}>Skip and apply directly</a>
        </Button>
      </div>
      {trackHref && (
        <div className='flex flex-wrap items-center justify-center gap-x-2 border-t border-neutral-100 pt-6'>
          <Body2 className='text-neutral-700'>Already applied?</Body2>
          <Link
            href={trackHref}
            size='s'
            underline='always'
            suffixIcon={<ArrowRight aria-hidden />}
            className='mobile:min-h-11'
          >
            Track your application
          </Link>
        </div>
      )}
    </FlowShell>
  );
}

export type {
  IEligibilityCheckProps,
  IEligibilityCriterion,
  IEligibilityResult,
  TEligibilityAnswers,
  TEligibilityStatus,
};
export { EligibilityCheck };
