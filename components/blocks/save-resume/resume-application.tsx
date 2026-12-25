'use client';

import { FlowActions, FlowHeader, FlowShell } from '@/components/blocks/portal-shell/flow-shell';
import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { DiscardDraftDialog } from '@/components/blocks/save-resume/discard-draft-dialog';
import { Button } from '@/components/ui/button';
import {
  StatusPipeline,
  StatusPipelineStep,
  type TStatusPipelineStatus,
} from '@/components/ui/status-pipeline';
import { Body2, Label2 } from '@/components/ui/typography';

import type { TStepFrame } from '@/components/blocks/journey-progress/journey-step';
import type { TActionResult } from '@/components/blocks/journey-progress/types';

type TSectionStatus = 'completed' | 'incomplete' | 'not-started';

interface IDraftSection {
  title: string;
  status: TSectionStatus;
}

const SECTION_STATUSES: Record<TSectionStatus, { step: TStatusPipelineStatus; label: string }> = {
  completed: { step: 'completed', label: 'Completed' },
  incomplete: { step: 'error', label: 'Information missing' },
  'not-started': { step: 'pending', label: 'Not started' },
};

interface IResumeApplicationProps extends TStepFrame {
  sections: IDraftSection[];
  /** When it was saved, already formatted. */
  lastSaved: string;
  /** Where to continue: the next section, or the first one with missing information. */
  continueHref: string;
  /** Opens the first section, keeping the answers. Used when information is missing. */
  beginningHref: string;
  /** Deletes the draft and starts again. Return a message if it failed. */
  onStartFresh: () => TActionResult | Promise<TActionResult>;
  /** Which application this is and when it was started. */
  description?: string;
}

/** Shows how far a draft got and where to pick it up. */
function ResumeApplication({
  sections,
  lastSaved,
  continueHref,
  beginningHref,
  onStartFresh,
  description,
  ...frame
}: IResumeApplicationProps) {
  const incomplete = sections.some(({ status }) => status === 'incomplete');
  const next = sections.findIndex(({ status }) => status !== 'completed') + 1;

  return (
    <FlowShell {...frame}>
      <FlowHeader
        title='Continue your application?'
        description={incomplete ? 'Some sections have missing information.' : description}
      />
      <section className='flex flex-col gap-4'>
        <SectionTitle>Your progress</SectionTitle>
        <StatusPipeline orientation='vertical' size='s' aria-label='Your progress'>
          {sections.map(({ title, status }) => {
            const { step, label } = SECTION_STATUSES[status];
            return (
              <StatusPipelineStep
                key={title}
                label={title}
                status={step}
                statusLabel={label}
                // The label already says the status to screen readers.
                description={
                  <Label2 aria-hidden className='text-sm leading-5 font-normal'>
                    {label}
                  </Label2>
                }
              />
            );
          })}
        </StatusPipeline>
        <Body2 className='text-neutral-700'>{`Last saved ${lastSaved}`}</Body2>
      </section>
      <FlowActions>
        <Button asChild size='l'>
          <a href={continueHref}>
            {incomplete
              ? 'Go to incomplete section'
              : next > 0
                ? `Continue from step ${next}`
                : 'Review and submit'}
          </a>
        </Button>
        {incomplete ? (
          <Button asChild size='l' variant='outline'>
            <a href={beginningHref}>Continue from beginning</a>
          </Button>
        ) : (
          <DiscardDraftDialog onDiscard={onStartFresh}>
            <Button type='button' size='l' variant='outline'>
              Start fresh
            </Button>
          </DiscardDraftDialog>
        )}
      </FlowActions>
    </FlowShell>
  );
}

export type { IDraftSection, IResumeApplicationProps, TSectionStatus };
export { ResumeApplication };
