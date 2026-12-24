import {
  PaymentSummary,
  PaymentSummaryDetail,
  PaymentSummaryLine,
  PaymentSummaryTotal,
} from '@/components/ui/payment-summary';

export function PaymentSummaryDefault() {
  return (
    <PaymentSummary title='Income Certificate Application' className='max-w-md'>
      <PaymentSummaryLine label='Application fee' amount={30} />
      <PaymentSummaryLine label='Processing charge' amount={5} />
      <PaymentSummaryLine label='GST (18%)' amount={6.3} />
      <PaymentSummaryTotal amount={41.3} />
    </PaymentSummary>
  );
}

export function PaymentSummaryWaived() {
  return (
    <PaymentSummary tone='success' title='Fee waived' className='max-w-md'>
      <PaymentSummaryLine label='Application fee' amount={0} originalAmount={30} />
      <PaymentSummaryLine label='Processing charge' amount={0} originalAmount={5} />
      <PaymentSummaryLine label='GST (18%)' amount={0} originalAmount={6.3} />
      <PaymentSummaryTotal label='Total payable' amount={0} originalAmount={41.3} />
    </PaymentSummary>
  );
}

export function PaymentSummaryReceipt() {
  return (
    <PaymentSummary tone='success' title='Payment receipt' className='max-w-md'>
      <PaymentSummaryLine label='Amount paid' amount={41.3} />
      <PaymentSummaryDetail
        label='Transaction ID'
        copyText='PG2026MH04127TX'
        copyLabel='Copy transaction ID'
      >
        PG2026MH04127TX
      </PaymentSummaryDetail>
      <PaymentSummaryDetail label='Method'>UPI</PaymentSummaryDetail>
      <PaymentSummaryDetail label='Date and time'>12 Apr 2026, 2:34 PM IST</PaymentSummaryDetail>
    </PaymentSummary>
  );
}

export function PaymentSummaryFailed() {
  return (
    <PaymentSummary tone='error' title='Failed payment' className='max-w-md'>
      <PaymentSummaryDetail label='Reason'>Bank declined</PaymentSummaryDetail>
      <PaymentSummaryLine label='Attempted amount' amount={41.3} />
      <PaymentSummaryDetail label='Method'>UPI</PaymentSummaryDetail>
      <PaymentSummaryDetail label='Date and time'>12 Apr 2026, 2:34 PM IST</PaymentSummaryDetail>
    </PaymentSummary>
  );
}
