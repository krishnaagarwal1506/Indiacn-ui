'use client';

import { noop, PAYMENT } from '@/components/blocks/payment/data';
import { Payment } from '@/components/blocks/payment/payment';
import { Body2 } from '@/components/ui/typography';

export { default as PaymentDefault } from '@/components/blocks/payment/page';

const RECEIPT = {
  amount: 41.3,
  transactionId: 'PG2026MH04127TX',
  applicationNumber: 'INC-2026-MH-04127',
  method: 'UPI',
  paidAt: '12 Apr 2026, 2:34 PM IST',
};

const FAILURE = {
  message: 'Bank declined the transaction. No amount was deducted from your account.',
  reason: 'Bank declined',
  amount: 41.3,
  methodId: 'upi',
  attemptedAt: '12 Apr 2026, 2:34 PM IST',
};

export function PaymentColumn() {
  return (
    <Payment
      {...PAYMENT}
      layout='column'
      aside={
        <Body2 className='text-lg leading-7 text-inherit'>
          See every charge before you pay. You get a receipt you can download.
        </Body2>
      }
    />
  );
}

export function PaymentFull() {
  return <Payment {...PAYMENT} layout='full' />;
}

export function PaymentMethod() {
  return <Payment {...PAYMENT} initialStep='method' />;
}

export function PaymentRedirecting() {
  return <Payment {...PAYMENT} initialStep='redirecting' />;
}

export function PaymentSuccess() {
  return <Payment {...PAYMENT} receipt={RECEIPT} />;
}

export function PaymentFailure() {
  return <Payment {...PAYMENT} failure={FAILURE} />;
}

export function PaymentWaived() {
  return (
    <Payment
      {...PAYMENT}
      waiverReason='You are eligible for fee waiver as an SC/ST applicant. No payment required.'
      onContinueWithoutPayment={noop}
    />
  );
}
