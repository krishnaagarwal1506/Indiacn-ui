'use client';

import { ComponentProps, ReactNode, useEffect, useRef } from 'react';

import { ReferenceNumber } from '@/components/blocks/application-tracker/reference-number';
import { PageTitle, SectionTitle } from '@/components/blocks/portal-shell/titles';
import { SlaLinear } from '@/components/ui/sla-progress';
import { Tag } from '@/components/ui/tag';
import { cn } from '@/lib/utils';

import type { ITrackerSla, TTrackerTone } from '@/components/blocks/application-tracker/types';

const SUMMARY_TONES: Record<TTrackerTone, string> = {
  neutral: 'bg-neutral-0 border-neutral-200',
  primary: 'bg-primary-50 border-primary-300',
  warning: 'bg-warning-50 border-warning-border',
  success: 'bg-success-50 border-success-border',
  error: 'bg-error-50 border-error-border',
  info: 'bg-info-50 border-info-border',
};

interface ITrackerSummaryProps extends Omit<ComponentProps<'div'>, 'title'> {
  title: string;
  referenceLabel: string;
  reference: string;
  /** State in words. A change is announced. */
  status?: string;
  statusTone?: TTrackerTone;
  statusIcon?: ReactNode;
  /** Tint of the card. */
  tone?: TTrackerTone;
  sla?: ITrackerSla;
  /** `1` makes the title the page heading. Use `2` when the page has another one. */
  headingLevel?: 1 | 2;
  /** Moves focus to the title when it appears, for a view the person just opened. */
  focusOnMount?: boolean;
}

/** What is being tracked, its number, its state and the time left. */
function TrackerSummary({
  className,
  title,
  referenceLabel,
  reference,
  status,
  statusTone = 'neutral',
  statusIcon,
  tone = 'neutral',
  sla,
  headingLevel = 1,
  focusOnMount = false,
  ...props
}: ITrackerSummaryProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const Heading = headingLevel === 1 ? PageTitle : SectionTitle;

  useEffect(() => {
    if (focusOnMount) rootRef.current?.querySelector<HTMLElement>('h1, h2')?.focus();
  }, [focusOnMount]);

  return (
    <div
      ref={rootRef}
      data-slot='tracker-summary'
      className={cn('flex flex-col gap-4 rounded-lg border p-4', SUMMARY_TONES[tone], className)}
      {...props}
    >
      <div className='flex flex-wrap items-start justify-between gap-x-4 gap-y-2'>
        <div className='min-w-0 flex-[1_1_12rem]'>
          <Heading tabIndex={-1} className='text-xl leading-7 break-words outline-none'>
            {title}
          </Heading>
          <ReferenceNumber label={referenceLabel} value={reference} />
        </div>
        <div role='status'>
          {status && (
            <Tag color={statusTone}>
              {statusIcon}
              {status}
            </Tag>
          )}
        </div>
      </div>
      {sla && (
        <SlaLinear
          shape='rounded'
          icon={null}
          value={sla.value}
          title={sla.label}
          status={sla.status}
        />
      )}
    </div>
  );
}

export { TrackerSummary };
