'use client';

import { ComponentProps, useId } from 'react';

import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import {
  JourneyTimeline,
  JourneyTimelineCard,
  JourneyTimelineDate,
  JourneyTimelineDescription,
  JourneyTimelineItem,
  JourneyTimelineNote,
  JourneyTimelineTitle,
} from '@/components/ui/journey-timeline';
import { Body2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

import type { ITrackerStage } from '@/components/blocks/application-tracker/types';

interface ITrackerTimelineProps extends Omit<ComponentProps<'section'>, 'title' | 'children'> {
  title: string;
  stages: ITrackerStage[];
  description?: string;
}

/** Every stage with its date and state. */
function TrackerTimeline({
  className,
  title,
  stages,
  description,
  ...props
}: ITrackerTimelineProps) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className={cn('flex flex-col gap-4', className)} {...props}>
      <div className='flex flex-col gap-1'>
        <SectionTitle id={titleId}>{title}</SectionTitle>
        {description && <Body2 className='m-0 text-neutral-700'>{description}</Body2>}
      </div>
      <JourneyTimeline aria-labelledby={titleId}>
        {stages.map(stage => (
          <JourneyTimelineItem key={stage.title} status={stage.status}>
            <JourneyTimelineCard header={<JourneyTimelineDate>{stage.date}</JourneyTimelineDate>}>
              <JourneyTimelineTitle>{stage.title}</JourneyTimelineTitle>
              {stage.description && (
                <JourneyTimelineDescription>{stage.description}</JourneyTimelineDescription>
              )}
              {stage.note && <JourneyTimelineNote>{stage.note}</JourneyTimelineNote>}
            </JourneyTimelineCard>
          </JourneyTimelineItem>
        ))}
      </JourneyTimeline>
    </section>
  );
}

export { TrackerTimeline };
