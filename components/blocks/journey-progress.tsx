'use client';

import {
  ComponentProps,
  FormEvent,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  FlowActions,
  FlowHeader,
  FlowShell,
  type IFlowShellProps,
} from '@/components/blocks/portal-shell';
import {
  Alert,
  AlertContent,
  AlertDescription,
  AlertTitle,
  type TAlertStatus,
} from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { DraftBanner } from '@/components/ui/draft-status';
import { Link } from '@/components/ui/link';
import { StatusPipeline, StatusPipelineStep } from '@/components/ui/status-pipeline';
import { Body2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 Journey Progress Indicator: the steps of an application above the form of the
 * current step, with a notice when a draft is resumed or the step has errors. The other
 * application blocks reuse the parts below.
 */

const ACTION_FAILED = 'Something went wrong. Check your connection and try again.';

/** Nothing when the action worked, or the message to show when it did not. */
type TActionResult = string | void;

/**
 * Runs an action that may talk to a server. A second call is ignored while one is running, and
 * a returned message or a rejected promise becomes `error`.
 */
function useStepAction(initialError?: string) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(initialError);
  const busy = useRef(false);

  const run = useCallback(async (action: () => TActionResult | Promise<TActionResult>) => {
    if (busy.current) return false;
    busy.current = true;
    setPending(true);
    setError(undefined);

    let message: TActionResult;
    try {
      message = await action();
    } catch {
      message = ACTION_FAILED;
    }

    busy.current = false;
    setPending(false);
    setError(message || undefined);
    return !message;
  }, []);

  return { pending, error, run };
}

const FOCUSABLE = 'input, select, textarea, button';

/** Moves focus to the first field marked `aria-invalid` in the form, once errors have rendered. */
function useFocusInvalid() {
  const formRef = useRef<HTMLFormElement>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (attempt === 0) return;
    const invalid = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    // A radio group is invalid as a whole; its first radio takes the focus.
    const target = invalid?.matches(FOCUSABLE)
      ? invalid
      : invalid?.querySelector<HTMLElement>(FOCUSABLE);
    target?.focus();
  }, [attempt]);

  const focusInvalid = useCallback(() => setAttempt(count => count + 1), []);

  return { formRef, focusInvalid };
}

interface IStepAlertProps extends Omit<ComponentProps<typeof Alert>, 'title' | 'type'> {
  title: ReactNode;
  status?: TAlertStatus;
}

/** Message inside a step. Read out when it appears. */
function StepAlert({ className, title, children, ...props }: IStepAlertProps) {
  return (
    <Alert live type='system' className={cn('items-start rounded-md px-4', className)} {...props}>
      <AlertContent className='flex-col items-start gap-1'>
        <AlertTitle>{title}</AlertTitle>
        {children && <AlertDescription>{children}</AlertDescription>}
      </AlertContent>
    </Alert>
  );
}

interface IStepError {
  /** `id` of the field, or of the first radio in a group. */
  fieldId: string;
  message: string;
}

interface IStepErrorSummaryProps extends Omit<ComponentProps<typeof Alert>, 'title' | 'type'> {
  title: ReactNode;
  errors: IStepError[];
}

/** Lists the errors of a step, each one a link to its field. */
function StepErrorSummary({ title, errors, ...props }: IStepErrorSummaryProps) {
  return (
    <StepAlert status='error' title={title} {...props}>
      <ul className='m-0 flex list-none flex-col gap-1 p-0'>
        {errors.map(({ fieldId, message }) => (
          <li key={fieldId}>
            <Link
              href={`#${fieldId}`}
              size='s'
              underline='always'
              className='text-error-text hover:text-error-text active:text-error-text'
            >
              {message}
            </Link>
          </li>
        ))}
      </ul>
    </StepAlert>
  );
}

interface IJourneyProgressProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Names of the steps, in order. */
  steps: string[];
  /** Position of the current step, from 0. */
  current: number;
  /** Marks the current step as needing attention. */
  hasError?: boolean;
  /** Names the list of steps. */
  label?: string;
}

/** Where someone is in an application: "Step 3 of 4" and the list of steps. */
function JourneyProgress({
  className,
  steps,
  current,
  hasError = false,
  label = 'Application progress',
  ...props
}: IJourneyProgressProps) {
  return (
    <div className={cn('flex min-w-0 flex-col', className)} {...props}>
      <Body2 className='text-neutral-700'>
        {`Step ${current + 1} of ${steps.length}: ${steps[current]}`}
      </Body2>
      <StatusPipeline aria-label={label} labelPosition='center'>
        {steps.map((step, index) => {
          const isCurrent = index === current;
          return (
            <StatusPipelineStep
              key={step}
              label={step}
              status={
                index < current
                  ? 'completed'
                  : !isCurrent
                    ? 'pending'
                    : hasError
                      ? 'error'
                      : 'active'
              }
              aria-current={isCurrent ? 'step' : undefined}
            />
          );
        })}
      </StatusPipeline>
    </div>
  );
}

/** Page frame options that every step passes on to `FlowShell`. */
type TStepFrame = Pick<IFlowShellProps, 'layout' | 'aside' | 'header' | 'footer'>;

const NO_ERRORS: IStepError[] = [];

interface IJourneyStepProps extends TStepFrame {
  steps: string[];
  /** Position of the current step, from 0. */
  current: number;
  title: string;
  /** The fields of this step. */
  children: ReactNode;
  /**
   * Called with the form when Continue is pressed. Check the fields and set `errors`, or save
   * and show the next step. Return a message if saving failed.
   */
  onContinue: (data: FormData) => TActionResult | Promise<TActionResult>;
  onBack?: () => void;
  description?: string;
  /** Problems with the fields. Also mark each field, for example with `FormField`. */
  errors?: IStepError[];
  /** The step was opened from a saved draft. */
  resumed?: boolean;
  /** Moves focus to the heading. Set it when the step replaces another one on the page. */
  focusOnMount?: boolean;
}

/** One step of an application, with the progress above it (UX4G Journey Progress Indicator). */
function JourneyStep({
  steps,
  current,
  title,
  children,
  onContinue,
  onBack,
  description,
  errors = NO_ERRORS,
  resumed = false,
  focusOnMount,
  ...frame
}: IJourneyStepProps) {
  const { pending, error, run } = useStepAction();
  const { formRef, focusInvalid } = useFocusInvalid();
  const hasErrors = errors.length > 0;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    await run(() => onContinue(data));
    focusInvalid();
  };

  return (
    <FlowShell {...frame}>
      <JourneyProgress steps={steps} current={current} hasError={hasErrors} />
      {hasErrors ? (
        <StepErrorSummary
          title={`${steps[current]}: ${errors.length} ${errors.length === 1 ? 'error' : 'errors'} found`}
          errors={errors}
        />
      ) : (
        resumed && (
          <DraftBanner
            aria-label='Saved draft'
            title={`Resuming from step ${current + 1}`}
            description='Your previous answers are filled in. Review them before you continue.'
          />
        )
      )}
      <FlowHeader title={title} description={description} focusOnMount={focusOnMount} />
      <form ref={formRef} noValidate className='flex flex-col gap-6' onSubmit={handleSubmit}>
        {children}
        {error && (
          <StepAlert status='error' title='We could not save this step'>
            {error}
          </StepAlert>
        )}
        <FlowActions>
          <Button type='submit' size='l' loading={pending}>
            Continue
          </Button>
          {onBack && (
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
          )}
        </FlowActions>
      </form>
    </FlowShell>
  );
}

export type { IJourneyProgressProps, IJourneyStepProps, IStepError, TActionResult, TStepFrame };
export {
  JourneyProgress,
  JourneyStep,
  StepAlert,
  StepErrorSummary,
  useFocusInvalid,
  useStepAction,
};
