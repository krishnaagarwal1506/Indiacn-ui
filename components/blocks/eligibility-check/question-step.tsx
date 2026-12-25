'use client';

import { FormEvent, useId, useState } from 'react';

import { StepAlert } from '@/components/blocks/journey-progress/step-alert';
import { useFocusInvalid } from '@/components/blocks/journey-progress/use-focus-invalid';
import { FlowActions, FlowHeader } from '@/components/blocks/portal-shell/flow-shell';
import { Button } from '@/components/ui/button';
import { InputMessage } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import {
  RadioGroup,
  RadioGroupContent,
  RadioGroupDescription,
  RadioGroupField,
  RadioGroupItem,
  RadioGroupLabel,
} from '@/components/ui/radio-group';
import { Body2 } from '@/components/ui/typography';

import type { IEligibilityQuestion } from '@/components/blocks/eligibility-check/types';

interface IQuestionStepProps {
  question: IEligibilityQuestion;
  index: number;
  total: number;
  answer: string | undefined;
  pending: boolean;
  error: string | undefined;
  focusOnMount: boolean;
  onAnswer: (value: string) => void;
  onBack: () => void;
  onContinue: () => Promise<void> | void;
}

/** One question with its options. */
function QuestionStep({
  question,
  index,
  total,
  answer,
  pending,
  error,
  focusOnMount,
  onAnswer,
  onBack,
  onContinue,
}: IQuestionStepProps) {
  const messageId = useId();
  const [missing, setMissing] = useState(false);
  const { formRef, focusInvalid } = useFocusInvalid();
  const showMissing = missing && !answer;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!answer) {
      setMissing(true);
      focusInvalid();
      return;
    }
    void onContinue();
  };

  return (
    <form ref={formRef} noValidate className='flex flex-col gap-6' onSubmit={handleSubmit}>
      <div className='flex flex-col gap-2'>
        <Body2 className='text-neutral-700'>{`Question ${index + 1} of ${total}`}</Body2>
        <Progress value={index + 1} max={total} aria-label='Questions' />
      </div>
      <FlowHeader
        title={question.title}
        description={question.description}
        focusOnMount={focusOnMount}
      />
      <div className='flex flex-col'>
        <RadioGroup
          required
          value={answer ?? ''}
          error={showMissing}
          disabled={pending}
          aria-label={question.title}
          aria-describedby={showMissing ? messageId : undefined}
          onValueChange={onAnswer}
        >
          {question.options.map(({ value, label, description }) => (
            <RadioGroupField
              key={value}
              className='has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary-50 rounded-md border border-neutral-200 p-4'
            >
              <RadioGroupItem value={value} />
              <RadioGroupContent>
                <RadioGroupLabel>{label}</RadioGroupLabel>
                {description && (
                  <RadioGroupDescription className='[&>svg]:hidden'>
                    {description}
                  </RadioGroupDescription>
                )}
              </RadioGroupContent>
            </RadioGroupField>
          ))}
        </RadioGroup>
        <div role='alert'>
          {showMissing && (
            <InputMessage id={messageId} status='error'>
              Select an answer to continue.
            </InputMessage>
          )}
        </div>
      </div>
      {error && (
        <StepAlert status='error' title='We could not check your answers'>
          {error}
        </StepAlert>
      )}
      <FlowActions>
        <Button type='submit' size='l' loading={pending}>
          {index + 1 === total ? 'Check eligibility' : 'Continue'}
        </Button>
        <Button
          type='button'
          size='l'
          variant='outline'
          color='neutral'
          disabled={pending}
          onClick={onBack}
        >
          Back
        </Button>
      </FlowActions>
    </form>
  );
}

export { QuestionStep };
