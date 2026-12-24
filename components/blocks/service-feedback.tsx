'use client';

import { Download, FileCheck, FolderLock } from 'lucide-react';
import { ChangeEvent, FormEvent, ReactNode, useCallback, useId, useRef, useState } from 'react';

import {
  FlowActions,
  FlowHeader,
  FlowShell,
  type IFlowShellProps,
} from '@/components/blocks/portal-shell';
import { Button } from '@/components/ui/button';
import { Chip, ChipGroup } from '@/components/ui/chip';
import { FeedbackRating } from '@/components/ui/feedback-widget';
import { FormField } from '@/components/ui/form-field';
import { InputMessage } from '@/components/ui/input';
import { Link } from '@/components/ui/link';
import { Textarea } from '@/components/ui/textarea';
import { Body2, Label1 } from '@/components/ui/typography';

/*
 * UX4G 3.4 pattern "Feedback & Communication / Service Completion & Feedback":
 * service completed, rating, rating with details, and submitted. UX4G rates
 * with five stars; this uses `FeedbackRating`, whose faces each have a name.
 * The name of the chosen face is also shown as text.
 */

const ACTION_FAILED = 'Something went wrong. Please try again.';
const RATING_NAMES = [
  'Very dissatisfied',
  'Dissatisfied',
  'Neutral',
  'Satisfied',
  'Very satisfied',
];

type TServiceFeedbackStep = 'completed' | 'rating' | 'submitted';

interface IServiceDocument {
  name: string;
  /** Size and type, such as `28 KB, PDF`. */
  note: string;
  /** Opens the document. */
  viewHref: string;
  /** Downloads it again. */
  downloadHref: string;
}

interface IServiceFeedbackValue {
  /** 1 to 5. */
  rating: number;
  improvements: string[];
  comment: string;
}

/** What a callback may answer. `error` is shown and the step does not change. */
interface IServiceFeedbackResult {
  error?: string;
}

type TFeedbackAnswer = IServiceFeedbackResult | void | Promise<IServiceFeedbackResult | void>;

interface IServiceFeedbackProps
  extends Pick<IFlowShellProps, 'layout' | 'aside' | 'header' | 'footer'> {
  document: IServiceDocument;
  onSubmit: (value: IServiceFeedbackValue) => TFeedbackAnswer;
  /** The citizen has finished or skipped. Go to the next page here. */
  onClose: () => void;
  /** What was completed. */
  description?: string;
  /** Adds a Save to DigiLocker button. */
  onSaveToDigiLocker?: () => TFeedbackAnswer;
  /** Choices for "What can we improve?". */
  improvements?: string[];
  commentMaxLength?: number;
  /** Screen to start on. */
  defaultStep?: TServiceFeedbackStep;
  /** Rating chosen at the start, for a rating link in an SMS or email. */
  defaultRating?: number;
}

const DEFAULT_IMPROVEMENTS = ['Content accuracy', 'Visual design', 'Speed', 'Fewer steps'];

/** Runs one action at a time and keeps its pending state and error. */
function useAction() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const busy = useRef(false);

  /** Resolves to whether the action worked. */
  const run = useCallback(async (action: () => TFeedbackAnswer) => {
    if (busy.current) return false;
    busy.current = true;
    setPending(true);
    setError(undefined);
    const answer = await Promise.resolve()
      .then(action)
      .catch(() => ({ error: ACTION_FAILED }));
    busy.current = false;
    setPending(false);
    setError(answer?.error);
    return !answer?.error;
  }, []);

  return { pending, error, run };
}

/** An error that belongs to the whole step. */
function ActionError({ children }: { children?: ReactNode }) {
  return (
    <div role='alert' className='empty:hidden'>
      {children && <InputMessage status='error'>{children}</InputMessage>}
    </div>
  );
}

interface IServiceCompletedProps {
  document: IServiceDocument;
  description: string;
  onRate: () => void;
  focusOnMount?: boolean;
  onSaveToDigiLocker?: () => TFeedbackAnswer;
}

/** The finished document, and the way to the rating. */
function ServiceCompleted({
  document: { name, note, viewHref, downloadHref },
  description,
  onRate,
  focusOnMount,
  onSaveToDigiLocker,
}: IServiceCompletedProps) {
  const [saved, setSaved] = useState(false);
  const { pending, error, run } = useAction();
  const handleSave = async () => {
    if (saved || !onSaveToDigiLocker) return;
    if (await run(onSaveToDigiLocker)) setSaved(true);
  };

  return (
    <>
      <FlowHeader
        focusOnMount={focusOnMount}
        tone='success'
        title='Service completed'
        description={description}
      />
      <div className='flex flex-wrap items-center justify-between gap-3 rounded-lg border border-neutral-200 p-4'>
        <div className='flex min-w-0 flex-1 items-center gap-3'>
          <FileCheck aria-hidden className='text-primary size-6 shrink-0' />
          <div className='flex min-w-0 flex-col'>
            <Label1 className='text-neutral wrap-anywhere'>{name}</Label1>
            <Body2 className='text-neutral-700'>{note}</Body2>
          </div>
        </div>
        <Link href={viewHref} aria-label={`View ${name}`} className='mobile:min-h-11'>
          View
        </Link>
      </div>
      <div className='flex flex-col gap-3'>
        {onSaveToDigiLocker && (
          <Button
            onClick={handleSave}
            loading={pending}
            prefixIcon={<FolderLock aria-hidden />}
            className='mobile:min-h-12'
          >
            {saved ? 'Saved to DigiLocker' : 'Save to DigiLocker'}
          </Button>
        )}
        <Button
          asChild
          variant='outline'
          prefixIcon={<Download aria-hidden />}
          className='mobile:min-h-12'
        >
          <a href={downloadHref} download>
            Download again
          </a>
        </Button>
        <div role='status' className='empty:hidden'>
          {saved && <InputMessage status='success'>{name} is now in your DigiLocker.</InputMessage>}
        </div>
        <ActionError>{error}</ActionError>
      </div>
      <FlowActions>
        <Button variant='text' onClick={onRate}>
          Rate this service
        </Button>
      </FlowActions>
    </>
  );
}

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

/** Service completed, rating and thank-you screens. */
function ServiceFeedback({
  document,
  onSubmit,
  onClose,
  description = 'Your document is ready.',
  onSaveToDigiLocker,
  improvements = DEFAULT_IMPROVEMENTS,
  commentMaxLength = 200,
  defaultStep = 'completed',
  defaultRating,
  ...shell
}: IServiceFeedbackProps) {
  const [{ step, moved }, setStep] = useState({ step: defaultStep, moved: false });
  const handleRate = () => setStep({ step: 'rating', moved: true });
  const handleSubmitted = () => setStep({ step: 'submitted', moved: true });

  return (
    <FlowShell {...shell}>
      {step === 'completed' && (
        <ServiceCompleted
          document={document}
          description={description}
          onRate={handleRate}
          focusOnMount={moved}
          onSaveToDigiLocker={onSaveToDigiLocker}
        />
      )}
      {step === 'rating' && (
        <ServiceRating
          improvements={improvements}
          commentMaxLength={commentMaxLength}
          onSubmit={onSubmit}
          onSubmitted={handleSubmitted}
          onSkip={onClose}
          defaultRating={defaultRating}
          focusOnMount={moved}
        />
      )}
      {step === 'submitted' && (
        <>
          <FlowHeader
            focusOnMount={moved}
            tone='success'
            title='Feedback submitted'
            description='Thank you for your feedback. It helps us improve government services.'
          />
          <FlowActions>
            <Button onClick={onClose}>Close</Button>
          </FlowActions>
        </>
      )}
    </FlowShell>
  );
}

export type {
  IServiceDocument,
  IServiceFeedbackProps,
  IServiceFeedbackResult,
  IServiceFeedbackValue,
  TServiceFeedbackStep,
};
export { ServiceFeedback };
