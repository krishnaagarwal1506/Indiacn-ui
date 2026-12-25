'use client';

import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';

import { ActionLink } from '@/components/blocks/payment/action-link';
import { FeeSummary } from '@/components/blocks/payment/fee-summary';
import { MethodStep } from '@/components/blocks/payment/method-step';
import { ACTIONS, totalOf } from '@/components/blocks/payment/utils';
import {
  FlowHeader,
  FlowShell,
  type IFlowShellProps,
} from '@/components/blocks/portal-shell/flow-shell';
import { Alert, AlertContent, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Modal, ModalContent, ModalDescription, ModalTitle } from '@/components/ui/modal';
import {
  formatRupees,
  PaymentSummary,
  PaymentSummaryDetail,
  PaymentSummaryLine,
  PaymentSummaryTotal,
} from '@/components/ui/payment-summary';
import { Spinner } from '@/components/ui/spinner';

import type { IPaymentFee, IPaymentMethod } from '@/components/blocks/payment/types';

/*
 * UX4G 3.4 Payment and Confirmation: fee summary, method, a dialog while the browser goes to
 * the payment gateway, then a receipt, a failure with a retry, or a fee waiver. It never asks
 * for a card number, UPI ID, PIN or bank login: the gateway does. Amounts and results shown
 * here must come from your server, which checks them with the gateway.
 */

const GENERIC_ERROR = 'We could not open the payment page. You have not been charged. Try again.';

const INLINE_ALERT = 'rounded-md px-4';

/** Resolve with nothing once the redirect has started, or with the message to show. */
type TActionResult = string | undefined | void;

type TPaymentStep = 'summary' | 'method' | 'success' | 'failure' | 'waived';

interface IPaymentReceipt {
  amount: number;
  transactionId: string;
  /** Such as "UPI". Leave out account details, or mask them. */
  method: string;
  /** Already formatted, with the time zone. */
  paidAt: string;
  /** Application reference number (ARN), if there is one now. */
  applicationNumber?: string;
}

interface IPaymentFailure {
  /** What happened, and whether money was taken. */
  message: string;
  reason: string;
  amount: number;
  /** Id of the method that failed, for "Try again". */
  methodId: string;
  attemptedAt: string;
}

interface IPaymentProps
  extends Pick<IFlowShellProps, 'layout' | 'size' | 'aside' | 'header' | 'footer'> {
  /** What the fee is for, such as "Income Certificate". */
  serviceName: string;
  /** Who gets the money. */
  payee: string;
  fees: IPaymentFee[];
  methods: IPaymentMethod[];
  /**
   * Creates the order on your server and sends the browser to the gateway. The "Redirecting"
   * dialog stays until the page changes. Resolve with a message to close it and show an error.
   */
  onPay: (methodId: string) => TActionResult | Promise<TActionResult>;
  /** Names the gateway, in the note under the fees. */
  gatewayName?: string;
  /** Why no fee is due. The flow then starts on the fee waived screen. */
  waiverReason?: string;
  onContinueWithoutPayment?: () => TActionResult | Promise<TActionResult>;
  /** Shows the success screen. Pass it when the citizen returns from the gateway. */
  receipt?: IPaymentReceipt;
  /** Shows the failure screen. Pass it when the citizen returns from the gateway. */
  failure?: IPaymentFailure;
  /**
   * Overrides the screen that `receipt`, `failure` or `waiverReason` would open. `redirecting`
   * is the method screen with its dialog open.
   */
  initialStep?: TPaymentStep | 'redirecting';
  /** Progress through the application, above the heading. */
  progress?: ReactNode;
  backHref?: string;
  trackHref?: string;
  /** The receipt as a PDF. */
  receiptHref?: string;
  servicesHref?: string;
  /** How to pay in cash at a Common Service Centre. */
  cscHref?: string;
}

/**
 * Pays a government service fee. The gateway sends the citizen back to a page of yours; render
 * this again there with `receipt` or `failure`. In a single-page app, give it a new `key`.
 */
function Payment({
  serviceName,
  payee,
  fees,
  methods,
  onPay,
  gatewayName,
  waiverReason,
  onContinueWithoutPayment,
  receipt,
  failure,
  initialStep,
  progress,
  backHref,
  trackHref,
  receiptHref,
  servicesHref,
  cscHref,
  ...shell
}: IPaymentProps) {
  const total = totalOf(fees);
  const startsRedirecting = initialStep === 'redirecting';
  const busy = useRef(startsRedirecting);
  const [step, setStep] = useState<TPaymentStep>(() => {
    if (initialStep) return initialStep === 'redirecting' ? 'method' : initialStep;
    if (receipt) return 'success';
    if (failure) return 'failure';
    return waiverReason ? 'waived' : 'summary';
  });
  // Focus follows the citizen to a new step, but stays put on page load.
  const [moved, setMoved] = useState(false);
  const [redirecting, setRedirecting] = useState(startsRedirecting);
  const [continuing, setContinuing] = useState(false);
  const [error, setError] = useState('');

  // The browser's Back button can bring this page back with the dialog still open.
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      busy.current = false;
      setRedirecting(false);
    };
    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, []);

  const goTo = (next: TPaymentStep) => {
    setError('');
    setMoved(true);
    setStep(next);
  };
  const handleSummary = () => goTo('summary');
  const handleMethods = () => goTo('method');

  const pay = useCallback(
    async (methodId: string) => {
      if (busy.current) return;
      busy.current = true;
      setError('');
      setRedirecting(true);
      let message: TActionResult;
      try {
        message = await onPay(methodId);
      } catch {
        message = GENERIC_ERROR;
      }
      // Without a message the redirect is under way, so the dialog stays.
      if (!message) return;
      busy.current = false;
      setRedirecting(false);
      setError(message);
    },
    [onPay],
  );
  const handleRetry = () => {
    if (failure) void pay(failure.methodId);
  };

  const handleContinue = async () => {
    if (busy.current) return;
    busy.current = true;
    setError('');
    setContinuing(true);
    try {
      setError((await onContinueWithoutPayment?.()) || '');
    } catch {
      setError('Something went wrong. Try again.');
    } finally {
      busy.current = false;
      setContinuing(false);
    }
  };

  const alert = error && (
    <Alert live type='system' status='error' className={INLINE_ALERT}>
      <AlertContent>
        <AlertDescription>{error}</AlertDescription>
      </AlertContent>
    </Alert>
  );
  const labelOf = (methodId: string) =>
    methods.find(({ id }) => id === methodId)?.label ?? methodId;

  return (
    <FlowShell {...shell}>
      {progress}
      {step === 'summary' && (
        <>
          <FlowHeader
            focusOnMount={moved}
            title='Payment'
            description={`Pay the application fee to complete your ${serviceName} submission.`}
          />
          <FeeSummary title={`${serviceName} application`} fees={fees} />
          <Alert type='system' status='info' className={INLINE_ALERT}>
            <AlertContent>
              <AlertDescription>
                {gatewayName
                  ? `You will pay on the ${gatewayName} page. This site never asks for your card number, PIN or bank password.`
                  : 'You will pay on the payment gateway page. This site never asks for your card number, PIN or bank password.'}
              </AlertDescription>
            </AlertContent>
          </Alert>
          <div className={ACTIONS}>
            <Button size='l' onClick={handleMethods}>
              Continue to payment
            </Button>
            <ActionLink href={backHref} variant='text'>
              Back to review
            </ActionLink>
          </div>
        </>
      )}

      {step === 'method' && (
        <MethodStep
          amount={total}
          methods={methods}
          focusOnMount={moved}
          onPay={pay}
          onBack={handleSummary}
          alert={alert}
        />
      )}

      {step === 'success' && receipt && (
        <>
          <FlowHeader
            tone='success'
            focusOnMount={moved}
            title='Payment successful'
            description={`${formatRupees(receipt.amount)} paid via ${receipt.method} to ${payee}.`}
          />
          <PaymentSummary tone='success' title='Payment receipt'>
            <PaymentSummaryLine label='Amount paid' amount={receipt.amount} />
            <PaymentSummaryDetail
              label='Transaction ID'
              copyText={receipt.transactionId}
              copyLabel='Copy transaction ID'
            >
              {receipt.transactionId}
            </PaymentSummaryDetail>
            {receipt.applicationNumber && (
              <PaymentSummaryDetail
                label='Application number (ARN)'
                copyText={receipt.applicationNumber}
                copyLabel='Copy application number'
              >
                {receipt.applicationNumber}
              </PaymentSummaryDetail>
            )}
            <PaymentSummaryDetail label='Method'>{receipt.method}</PaymentSummaryDetail>
            <PaymentSummaryDetail label='Date and time'>{receipt.paidAt}</PaymentSummaryDetail>
          </PaymentSummary>
          <div className={ACTIONS}>
            <ActionLink href={trackHref}>Track my application</ActionLink>
            <ActionLink href={receiptHref} variant='outline' download>
              Download receipt (PDF)
            </ActionLink>
            <ActionLink href={servicesHref} variant='text'>
              Return to services
            </ActionLink>
          </div>
        </>
      )}

      {step === 'failure' && failure && (
        <>
          <FlowHeader
            tone='error'
            focusOnMount={moved}
            title='Payment failed'
            description={failure.message}
          />
          <PaymentSummary tone='error' title='What happened'>
            <PaymentSummaryDetail label='Reason'>{failure.reason}</PaymentSummaryDetail>
            <PaymentSummaryLine label='Attempted amount' amount={failure.amount} />
            <PaymentSummaryDetail label='Method'>{labelOf(failure.methodId)}</PaymentSummaryDetail>
            <PaymentSummaryDetail label='Date and time'>{failure.attemptedAt}</PaymentSummaryDetail>
          </PaymentSummary>
          {alert}
          <div className={ACTIONS}>
            <Button size='l' onClick={handleRetry}>
              {`Try again with ${labelOf(failure.methodId)}`}
            </Button>
            <Button size='l' variant='outline' onClick={handleMethods}>
              Try a different method
            </Button>
            <ActionLink href={cscHref} variant='text'>
              Pay at CSC centre
            </ActionLink>
          </div>
        </>
      )}

      {step === 'waived' && (
        <>
          <FlowHeader
            tone='success'
            focusOnMount={moved}
            title='Fee waived'
            description={waiverReason}
          />
          <PaymentSummary tone='success' title={`${serviceName} application`}>
            {fees.map(({ label, amount }) => (
              <PaymentSummaryLine key={label} label={label} amount={amount} />
            ))}
            <PaymentSummaryLine label='Waiver applied' amount={-total} />
            <PaymentSummaryTotal label='Total payable' amount={0} originalAmount={total} />
          </PaymentSummary>
          {alert}
          <div className={ACTIONS}>
            <Button size='l' loading={continuing} onClick={handleContinue}>
              Proceed without payment
            </Button>
            <Button size='l' variant='text' disabled={continuing} onClick={handleSummary}>
              Pay anyway
            </Button>
          </div>
        </>
      )}

      {/* No close button and no handler: the citizen must not leave halfway. */}
      <Modal open={redirecting}>
        <ModalContent size='s'>
          <div className='flex flex-col items-center gap-3 p-6 text-center'>
            <Spinner decorative variant='split' size='l' />
            <ModalTitle>Redirecting</ModalTitle>
            <ModalDescription>
              Please do not close or refresh this page. We are taking you to the payment page.
            </ModalDescription>
          </div>
        </ModalContent>
      </Modal>
    </FlowShell>
  );
}

export type { IPaymentFailure, IPaymentProps, IPaymentReceipt, TPaymentStep };
export { Payment };
