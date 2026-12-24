'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { Check, Copy } from 'lucide-react';
import { ComponentProps, ReactNode, useCallback, useEffect, useId, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Label1, Label2, Title2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 payment card (`ux4g-payment` with `ux4g-table-m`): a rounded box with a 1px
 * border, a semibold title row, then one row per fee with a secondary label at the start and
 * a semibold amount at the end. A rule separates the total, whose amount is larger. The
 * receipt sits on the soft success colour and a failed payment on the soft error colour,
 * with a border to match.
 *
 * Departures from 3.4: a description list, not a table without header cells; amounts are
 * numbers in rupees, written by Intl for India (₹1,00,000.00, not "Rs"); a waived or reduced
 * fee keeps the old amount, struck through, beside the new one; a value such as the
 * transaction ID can have a copy button; the tints are the -50 step, which passes AA with
 * this text in dark mode too.
 */

const COPIED_MS = 2000;

const RUPEES = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

/** Writes an amount in rupees the Indian way: 125000 becomes ₹1,25,000.00. */
const formatRupees = (amount: number) => RUPEES.format(amount);

const PAYMENT_SUMMARY_VARIANTS = cva('w-full overflow-hidden rounded-xl border', {
  variants: {
    tone: {
      default: 'border-neutral-200 bg-neutral-0 [--payment-rule:var(--color-neutral-200)]',
      success: 'border-success-border bg-success-50 [--payment-rule:var(--color-success-border)]',
      error: 'border-error-border bg-error-50 [--payment-rule:var(--color-error-border)]',
    },
  },
  defaultVariants: { tone: 'default' },
});

interface IPaymentSummaryProps
  extends Omit<ComponentProps<'section'>, 'title'>,
    VariantProps<typeof PAYMENT_SUMMARY_VARIANTS> {
  /** What the payment is for. */
  title?: ReactNode;
  /** Heading level of the title. */
  titleLevel?: 2 | 3 | 4;
}

/** Box of fee lines or transaction details (UX4G 3.4 payment card), as a description list. */
function PaymentSummary({
  className,
  tone,
  title,
  titleLevel = 2,
  children,
  ...props
}: IPaymentSummaryProps) {
  const titleId = useId();

  return (
    <section
      data-slot='payment-summary'
      aria-labelledby={title ? titleId : undefined}
      className={cn(PAYMENT_SUMMARY_VARIANTS({ tone }), className)}
      {...props}
    >
      {title && (
        <Title2
          id={titleId}
          role='heading'
          aria-level={titleLevel}
          className='text-neutral m-0 border-b border-(--payment-rule) px-4 py-3 text-base/5 font-semibold tracking-normal'
        >
          {title}
        </Title2>
      )}
      <dl className='m-0 py-2'>{children}</dl>
    </section>
  );
}

interface IPaymentRowProps extends Omit<ComponentProps<'div'>, 'children'> {
  label: ReactNode;
  children: ReactNode;
  labelClassName?: string;
}

/** A label and its value on one line; the value wraps under a long label. */
function PaymentRow({ className, label, labelClassName, children, ...props }: IPaymentRowProps) {
  return (
    <div
      className={cn('flex flex-wrap items-center justify-between gap-x-4 px-4 py-2', className)}
      {...props}
    >
      <dt className='min-w-0'>
        <Label1
          className={cn(
            'text-sm leading-5 font-normal tracking-normal text-neutral-700',
            labelClassName,
          )}
        >
          {label}
        </Label1>
      </dt>
      <dd className='text-neutral m-0 ms-auto flex min-w-0 flex-wrap items-center justify-end gap-x-2 text-end text-base leading-6 font-semibold [overflow-wrap:anywhere]'>
        {children}
      </dd>
    </div>
  );
}

interface IAmountProps {
  amount: number;
  originalAmount?: number;
  originalLabel?: string;
}

/** The amount, after the struck-through amount it replaces. */
function Amount({ amount, originalAmount, originalLabel = 'Was' }: IAmountProps) {
  return (
    <>
      {originalAmount !== undefined && originalAmount !== amount && (
        <Label2 className='text-sm leading-5 font-normal tracking-normal text-neutral-700'>
          {/* Screen readers often skip <del>, so the word says it. */}
          <Label2 className='sr-only'>{`${originalLabel} `}</Label2>
          <del>{formatRupees(originalAmount)}</del>
        </Label2>
      )}
      <div>{formatRupees(amount)}</div>
    </>
  );
}

interface IPaymentSummaryLineProps extends Omit<ComponentProps<'div'>, 'children'>, IAmountProps {
  /** Name of the fee, tax or waiver. */
  label: ReactNode;
}

/** One fee. Use a negative `amount` for a waiver or discount. */
function PaymentSummaryLine({
  amount,
  originalAmount,
  originalLabel,
  ...props
}: IPaymentSummaryLineProps) {
  return (
    <PaymentRow data-slot='payment-summary-line' {...props}>
      <Amount amount={amount} originalAmount={originalAmount} originalLabel={originalLabel} />
    </PaymentRow>
  );
}

interface IPaymentSummaryTotalProps extends Omit<IPaymentSummaryLineProps, 'label'> {
  label?: ReactNode;
}

/** The amount to pay, under a rule. */
function PaymentSummaryTotal({
  className,
  label = 'Total',
  amount,
  originalAmount,
  originalLabel,
  ...props
}: IPaymentSummaryTotalProps) {
  return (
    <PaymentRow
      data-slot='payment-summary-total'
      label={label}
      labelClassName='text-neutral text-base leading-6 font-semibold'
      className={cn('mt-2 border-t border-(--payment-rule) pt-3 [&>dd]:text-lg', className)}
      {...props}
    >
      <Amount amount={amount} originalAmount={originalAmount} originalLabel={originalLabel} />
    </PaymentRow>
  );
}

interface IPaymentSummaryDetailProps extends Omit<ComponentProps<'div'>, 'children'> {
  label: ReactNode;
  children: ReactNode;
  /** Adds a button that copies this text. */
  copyText?: string;
  /** Name of the copy button. Say what is copied. */
  copyLabel?: string;
  copiedLabel?: string;
}

/** One detail of a receipt, such as the transaction ID or the date. */
function PaymentSummaryDetail({
  children,
  copyText,
  copyLabel = 'Copy',
  copiedLabel = 'Copied',
  ...props
}: IPaymentSummaryDetailProps) {
  return (
    <PaymentRow data-slot='payment-summary-detail' {...props}>
      <div className='min-w-0'>{children}</div>
      {copyText && <CopyButton text={copyText} label={copyLabel} copiedLabel={copiedLabel} />}
    </PaymentRow>
  );
}

interface ICopyButtonProps {
  text: string;
  label: string;
  copiedLabel: string;
}

/** Copies a reference and says so, in the icon and to screen readers. */
function CopyButton({ text, label, copiedLabel }: ICopyButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Clipboard access can be refused; the text can still be selected.
    }
  }, [text]);

  return (
    <>
      <Button
        iconButton
        size='s'
        variant='text'
        aria-label={label}
        className='mobile:size-11 -my-1'
        onClick={handleCopy}
      >
        {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
      </Button>
      <div role='status' className='sr-only'>
        {copied ? copiedLabel : ''}
      </div>
    </>
  );
}

export type {
  IPaymentSummaryDetailProps,
  IPaymentSummaryLineProps,
  IPaymentSummaryProps,
  IPaymentSummaryTotalProps,
};

export {
  formatRupees,
  PAYMENT_SUMMARY_VARIANTS,
  PaymentSummary,
  PaymentSummaryDetail,
  PaymentSummaryLine,
  PaymentSummaryTotal,
};
