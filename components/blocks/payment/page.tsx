'use client';

import { PAYMENT } from '@/components/blocks/payment/data';
import { Payment } from '@/components/blocks/payment/payment';

/** Pay a fee. Replace the sample data and handlers with your own. */
export default function Page() {
  return <Payment {...PAYMENT} />;
}
