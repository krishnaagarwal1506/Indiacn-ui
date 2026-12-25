'use client';

import { useState } from 'react';

import {
  FlowActions,
  FlowHeader,
  FlowShell,
  type IFlowShellProps,
} from '@/components/blocks/portal-shell/flow-shell';
import { ServiceCompleted } from '@/components/blocks/service-feedback/service-completed';
import { ServiceRating } from '@/components/blocks/service-feedback/service-rating';
import { Button } from '@/components/ui/button';

import type {
  IServiceDocument,
  IServiceFeedbackValue,
  TFeedbackAnswer,
} from '@/components/blocks/service-feedback/types';

type TServiceFeedbackStep = 'completed' | 'rating' | 'submitted';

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

export type { IServiceFeedbackProps, TServiceFeedbackStep };
export { ServiceFeedback };
