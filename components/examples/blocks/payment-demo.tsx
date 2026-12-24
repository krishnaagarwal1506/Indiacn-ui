'use client';

import { Payment } from '@/components/blocks/payment';
import { Progress } from '@/components/ui/progress';
import { Body2, Label2 } from '@/components/ui/typography';

/** Stands in for creating the order and going to the gateway. */
const noop = () => undefined;

const PAYMENT = {
  serviceName: 'Income Certificate',
  payee: 'Revenue Department, Maharashtra',
  fees: [
    { label: 'Application fee', amount: 30 },
    { label: 'Processing charge', amount: 5 },
    { label: 'GST (18%)', amount: 6.3 },
  ],
  methods: [
    { id: 'upi', label: 'UPI', description: 'Pay with any UPI app' },
    { id: 'net-banking', label: 'Net Banking', description: '60+ banks supported' },
    { id: 'card', label: 'Debit / Credit Card', description: 'Visa, MasterCard, RuPay' },
    { id: 'csc', label: 'CSC Centre', description: 'Pay in cash at your nearest CSC' },
  ],
  gatewayName: 'PayGov',
  progress: (
    <div className='flex flex-col gap-2'>
      <Label2 className='tracking-normal text-neutral-700'>Step 4 of 4: Payment</Label2>
      <Progress size='sm' value={4} max={4} aria-label='Application progress' />
    </div>
  ),
  backHref: '#review',
  trackHref: '#track',
  receiptHref: '#receipt.pdf',
  servicesHref: '#services',
  cscHref: '#csc',
  onPay: noop,
};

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

export function PaymentDefault() {
  return <Payment {...PAYMENT} />;
}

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
