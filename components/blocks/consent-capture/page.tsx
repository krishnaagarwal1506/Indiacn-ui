'use client';

import { ConsentCapture } from '@/components/blocks/consent-capture/consent-capture';
import { REQUEST } from '@/components/blocks/consent-capture/data';

/** Ask for consent, item by item. Replace the sample data and handlers with your own. */
export default function Page() {
  return <ConsentCapture {...REQUEST} />;
}
