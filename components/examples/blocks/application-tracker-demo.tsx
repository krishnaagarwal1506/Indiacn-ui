'use client';

import { ApplicationTracker } from '@/components/blocks/application-tracker/application-tracker';
import {
  SUBMITTED,
  VERIFIED,
  REVIEW,
  IN_REVIEW,
  BASE,
  SLA,
} from '@/components/blocks/application-tracker/data';

export { default as ApplicationTrackerUnderReview } from '@/components/blocks/application-tracker/page';

/** Your app opens the upload page, starts a new form, or calls its server here. */
const handleAction = () => {};

export function ApplicationTrackerUnderReviewFull() {
  return (
    <ApplicationTracker
      {...BASE}
      layout='full'
      status='under-review'
      stages={IN_REVIEW}
      sla={SLA}
    />
  );
}

export function ApplicationTrackerActionNeeded() {
  return (
    <ApplicationTracker
      {...BASE}
      status='action-needed'
      stages={IN_REVIEW}
      sla={{ ...SLA, status: 'warning' }}
      notice={{
        title: 'Upload your income proof',
        description: 'The officer needs this document to continue the review.',
      }}
      onAction={handleAction}
    />
  );
}

export function ApplicationTrackerRejected() {
  return (
    <ApplicationTracker
      {...BASE}
      status='rejected'
      stages={[
        SUBMITTED,
        VERIFIED,
        {
          ...REVIEW,
          status: 'completed',
          title: 'Application rejected',
          description: 'The income proof could not be read.',
        },
      ]}
      notice={{
        title: 'Why was this rejected?',
        description: 'The scan of your income proof was too blurry to read.',
        steps: [
          'Scan the document again in good light',
          'Save it as a clear JPG or PDF under 2 MB',
          'Reapply with the new document',
        ],
      }}
      onAction={handleAction}
      contactHref='#district-office'
      contactLabel='Contact district office'
    />
  );
}

export function ApplicationTrackerDelayed() {
  return (
    <ApplicationTracker
      {...BASE}
      status='delayed'
      stages={[
        SUBMITTED,
        VERIFIED,
        { ...REVIEW, note: 'Extra checks at Pune District Office' },
        { title: 'Certificate issued', date: 'Now expected 25 Apr 2026', status: 'pending' },
      ]}
      sla={{ value: 90, label: '2 days left of the first date', status: 'warning' }}
      notice={{
        title: 'Your application is delayed',
        description:
          'Pune District Office is doing extra checks. The new expected date is 25 Apr 2026.',
      }}
      onAction={handleAction}
    />
  );
}

export function ApplicationTrackerApproved() {
  return (
    <ApplicationTracker
      {...BASE}
      status='approved'
      stages={[
        SUBMITTED,
        VERIFIED,
        { ...REVIEW, status: 'completed' },
        { title: 'Certificate issued', date: '20 Apr 2026, 04:10 PM', status: 'completed' },
      ]}
      onAction={handleAction}
      contactHref='#district-office'
      contactLabel='Contact district office'
    />
  );
}
