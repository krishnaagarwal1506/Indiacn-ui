'use client';

import { FormEvent, ReactNode } from 'react';

import { JourneyProgress } from '@/components/blocks/journey-progress/journey-progress';
import { StepAlert, StepErrorSummary } from '@/components/blocks/journey-progress/step-alert';
import { useFocusInvalid } from '@/components/blocks/journey-progress/use-focus-invalid';
import {
  FlowActions,
  FlowHeader,
  FlowShell,
  type IFlowShellProps,
} from '@/components/blocks/portal-shell/flow-shell';
import { useAction } from '@/components/blocks/portal-shell/use-action';
import { Button } from '@/components/ui/button';
import { DraftBanner } from '@/components/ui/draft-status';

import type { IStepError, TActionResult } from '@/components/blocks/journey-progress/types';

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
  const { pending, error, run } = useAction();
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

export type { IJourneyStepProps, TStepFrame };
export { JourneyStep };
