'use client';

import { DOCUMENT, noop } from '@/components/blocks/service-feedback/data';
import {
  type IServiceFeedbackProps,
  ServiceFeedback,
} from '@/components/blocks/service-feedback/service-feedback';
import { Body1 } from '@/components/ui/typography';

export { default as ServiceFeedbackCompleted } from '@/components/blocks/service-feedback/page';

/** The block with sample data. */
function ServiceFeedbackDemo(
  props: Pick<IServiceFeedbackProps, 'layout' | 'aside' | 'defaultStep' | 'defaultRating'>,
) {
  return (
    <ServiceFeedback
      document={DOCUMENT}
      description='Your income certificate has been downloaded to your device.'
      onSaveToDigiLocker={noop}
      onSubmit={noop}
      onClose={noop}
      {...props}
    />
  );
}

export function ServiceFeedbackCompletedColumn() {
  return (
    <ServiceFeedbackDemo
      layout='column'
      aside={
        <div className='flex max-w-md flex-col gap-3'>
          <Body1 className='text-3xl leading-10 font-semibold'>Your certificate is ready</Body1>
          <Body1>Keep a copy in DigiLocker to share it with other departments.</Body1>
        </div>
      }
    />
  );
}

export function ServiceFeedbackCompletedFull() {
  return <ServiceFeedbackDemo layout='full' />;
}

export function ServiceFeedbackRating() {
  return <ServiceFeedbackDemo defaultStep='rating' />;
}

export function ServiceFeedbackRatingDetails() {
  return <ServiceFeedbackDemo defaultStep='rating' defaultRating={4} />;
}

export function ServiceFeedbackSubmitted() {
  return <ServiceFeedbackDemo defaultStep='submitted' />;
}
