'use client';

import { type IServiceFeedbackProps, ServiceFeedback } from '@/components/blocks/service-feedback';
import { Body1 } from '@/components/ui/typography';

const DOCUMENT = {
  name: 'income_certificate_2026.pdf',
  note: '28 KB, PDF',
  viewHref: '#view',
  downloadHref: '#download',
};

/** Send the value to your server here. Return `{ error }` to show a message. */
const noop = () => undefined;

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

export function ServiceFeedbackCompleted() {
  return <ServiceFeedbackDemo />;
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
