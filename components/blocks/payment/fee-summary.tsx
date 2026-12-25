import { totalOf } from '@/components/blocks/payment/utils';
import {
  PaymentSummary,
  PaymentSummaryLine,
  PaymentSummaryTotal,
} from '@/components/ui/payment-summary';

import type { IPaymentFee } from '@/components/blocks/payment/types';

/** The fees and their total. */
function FeeSummary({ title, fees }: { title: string; fees: IPaymentFee[] }) {
  return (
    <PaymentSummary title={title}>
      {fees.map(({ label, amount }) => (
        <PaymentSummaryLine key={label} label={label} amount={amount} />
      ))}
      <PaymentSummaryTotal amount={totalOf(fees)} />
    </PaymentSummary>
  );
}

export { FeeSummary };
