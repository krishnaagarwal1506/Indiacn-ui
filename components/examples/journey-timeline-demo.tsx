import { FileText } from 'lucide-react';

import {
  JourneyTimeline,
  JourneyTimelineCard,
  JourneyTimelineContainer,
  JourneyTimelineDate,
  JourneyTimelineDescription,
  JourneyTimelineHeader,
  JourneyTimelineItem,
  JourneyTimelineNote,
  JourneyTimelineTitle,
} from '@/components/ui/journey-timeline';
import { Tag } from '@/components/ui/tag';

export function JourneyTimelineDefault() {
  return (
    <JourneyTimeline aria-label='Income certificate application' className='w-full max-w-lg'>
      <JourneyTimelineItem status='completed'>
        <JourneyTimelineCard
          header={<JourneyTimelineDate>1 Apr 2026</JourneyTimelineDate>}
          action={<Tag color='success'>Done</Tag>}
        >
          <JourneyTimelineTitle>Application submitted</JourneyTimelineTitle>
        </JourneyTimelineCard>
      </JourneyTimelineItem>
      <JourneyTimelineItem status='active'>
        <JourneyTimelineCard
          header={<JourneyTimelineDate>10 Apr 2026</JourneyTimelineDate>}
          action={<Tag variant='filled'>In review</Tag>}
        >
          <JourneyTimelineTitle>Document verification</JourneyTimelineTitle>
          <JourneyTimelineDescription>
            An officer is checking your ID and address proof.
          </JourneyTimelineDescription>
          <JourneyTimelineNote>2 days remaining</JourneyTimelineNote>
        </JourneyTimelineCard>
      </JourneyTimelineItem>
      <JourneyTimelineItem>
        <JourneyTimelineCard
          header={<JourneyTimelineDate>Expected 18 Apr 2026</JourneyTimelineDate>}
          action={<Tag color='neutral'>Upcoming</Tag>}
        >
          <JourneyTimelineTitle>Certificate issued</JourneyTimelineTitle>
        </JourneyTimelineCard>
      </JourneyTimelineItem>
    </JourneyTimeline>
  );
}

export function JourneyTimelineHorizontal() {
  return (
    <JourneyTimelineContainer className='w-full max-w-lg'>
      <JourneyTimelineHeader>
        <div>
          <JourneyTimelineTitle>Income certificate</JourneyTimelineTitle>
          <JourneyTimelineDescription>Step 2 of 4</JourneyTimelineDescription>
        </div>
        <FileText aria-hidden='true' />
      </JourneyTimelineHeader>
      <JourneyTimeline orientation='horizontal' aria-label='Application progress'>
        <JourneyTimelineItem status='completed' label='Submitted' />
        <JourneyTimelineItem status='active' label='Verification' />
        <JourneyTimelineItem label='Approval' />
        <JourneyTimelineItem label='Issued' />
      </JourneyTimeline>
      <JourneyTimelineCard
        header={<JourneyTimelineDate>10 Apr 2026</JourneyTimelineDate>}
        action={<Tag color='neutral'>In review</Tag>}
      >
        <JourneyTimelineTitle>Document verification</JourneyTimelineTitle>
      </JourneyTimelineCard>
    </JourneyTimelineContainer>
  );
}
