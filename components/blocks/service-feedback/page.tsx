'use client';

import { DOCUMENT, noop } from '@/components/blocks/service-feedback/data';
import { ServiceFeedback } from '@/components/blocks/service-feedback/service-feedback';

/** Service completed, then a rating. Replace the sample data and handlers with your own. */
export default function Page() {
  return (
    <ServiceFeedback
      document={DOCUMENT}
      description='Your income certificate has been downloaded to your device.'
      onSaveToDigiLocker={noop}
      onSubmit={noop}
      onClose={noop}
    />
  );
}
