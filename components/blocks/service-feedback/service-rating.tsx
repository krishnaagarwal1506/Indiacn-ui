'use client';

import { ChangeEvent, FormEvent, useCallback, useId, useState } from 'react';

import { FlowActions, FlowHeader } from '@/components/blocks/portal-shell/flow-shell';
import { useAction } from '@/components/blocks/portal-shell/use-action';
import { ActionError } from '@/components/blocks/service-feedback/action-error';
import { Button } from '@/components/ui/button';
import { Chip, ChipGroup } from '@/components/ui/chip';
import { FeedbackRating } from '@/components/ui/feedback-widget';
import { FormField } from '@/components/ui/form-field';
import { InputMessage } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Body2, Label1 } from '@/components/ui/typography';

import type {
  IServiceFeedbackValue,
  TFeedbackAnswer,
} from '@/components/blocks/service-feedback/types';

const RATING_NAMES = [
  'Very dissatisfied',
  'Dissatisfied',
  'Neutral',
  'Satisfied',
  'Very satisfied',
];

interface IServiceRatingProps {
  improvements: string[];
  commentMaxLength: number;
  onSubmit: (value: IServiceFeedbackValue) => TFeedbackAnswer;
  onSubmitted: () => void;
  onSkip: () => void;
  defaultRating?: number;
  focusOnMount?: boolean;
}

/** Rating, then what to improve once a rating is chosen. */
function ServiceRating({
  improvements,
  commentMaxLength,
  onSubmit,
  onSubmitted,
  onSkip,
  defaultRating,
  focusOnMount,
}: IServiceRatingProps) {
  const id = useId();
  const [rating, setRating] = useState<number | null>(defaultRating ?? null);
  const [chosen, setChosen] = useState<string[]>([]);
  const [comment, setComment] = useState('');
  const [showError, setShowError] = useState(false);
  const { pending, error, run } = useAction();
  const missing = showError && rating === null;

  const handleComment = useCallback(
    (event: ChangeEvent<HTMLTextAreaElement>) => setComment(event.target.value),
    [],
  );
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (rating === null) {
      setShowError(true);
      event.currentTarget.querySelector<HTMLElement>('[role="radio"]')?.focus();
      return;
    }
    const value = { rating, improvements: chosen, comment: comment.trim() };
    if (await run(() => onSubmit(value))) onSubmitted();
  };

  return (
    <>
      <FlowHeader
        focusOnMount={focusOnMount}
        title='Rate your experience'
        description='How was this service for you?'
        className='items-center text-center'
      />
      <form noValidate onSubmit={handleSubmit} className='flex flex-col gap-6'>
        <div className='flex flex-col items-center gap-2'>
          <FeedbackRating
            value={rating}
            onChange={setRating}
            className='mobile:gap-2'
            aria-describedby={`${id}-rating`}
          />
          <div id={`${id}-rating`} role='status' className='min-h-5 text-center'>
            {missing ? (
              <InputMessage status='error'>Choose a rating.</InputMessage>
            ) : (
              <Body2 className='text-neutral-700'>
                {rating === null
                  ? 'Choose one of five faces'
                  : `${RATING_NAMES[rating - 1]}, ${rating} of 5`}
              </Body2>
            )}
          </div>
        </div>
        {rating !== null && (
          <>
            {improvements.length > 0 && (
              <div className='flex flex-col gap-3'>
                <Label1 id={`${id}-improve`} className='text-neutral'>
                  What can we improve?
                </Label1>
                <ChipGroup
                  type='filter'
                  value={chosen}
                  onValueChange={setChosen}
                  aria-labelledby={`${id}-improve`}
                  className='gap-3'
                >
                  {improvements.map(option => (
                    <Chip key={option} value={option} className='mobile:min-h-11'>
                      {option}
                    </Chip>
                  ))}
                </ChipGroup>
              </div>
            )}
            <FormField optional label='Your comments'>
              <Textarea
                value={comment}
                onChange={handleComment}
                maxLength={commentMaxLength}
                showCount
                placeholder='Tell us how we can improve this portal'
              />
            </FormField>
            <Body2 className='text-neutral-700'>
              Do not include personal details such as your Aadhaar number or password.
            </Body2>
          </>
        )}
        <ActionError>{error}</ActionError>
        <FlowActions>
          <Button type='submit' loading={pending}>
            Submit
          </Button>
          <Button type='button' variant='text' onClick={onSkip} disabled={pending}>
            Skip
          </Button>
        </FlowActions>
      </form>
    </>
  );
}

export { ServiceRating };
