import { ComponentProps } from 'react';

import { StatusPipeline, StatusPipelineStep } from '@/components/ui/status-pipeline';
import { Body2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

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

export type { IJourneyProgressProps };
export { JourneyProgress };
