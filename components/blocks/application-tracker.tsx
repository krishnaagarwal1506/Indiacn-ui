'use client';

import { ArrowLeft, Copy } from 'lucide-react';
import { ComponentProps, ReactNode, useCallback, useEffect, useId, useRef, useState } from 'react';

import {
  FlowShell,
  type IFlowShellProps,
  PageTitle,
  SectionTitle,
} from '@/components/blocks/portal-shell';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  JourneyTimeline,
  JourneyTimelineCard,
  JourneyTimelineDate,
  JourneyTimelineDescription,
  JourneyTimelineItem,
  JourneyTimelineNote,
  JourneyTimelineTitle,
  type TJourneyTimelineStatus,
} from '@/components/ui/journey-timeline';
import { Link } from '@/components/ui/link';
import { SlaLinear, type TSlaStatus } from '@/components/ui/sla-progress';
import { Tag } from '@/components/ui/tag';
import { Body2, Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 Status Tracker / Application Status Tracker: one page per state of an application
 * (under review, action needed, rejected, delayed, approved). The parts at the top are shared
 * with the grievance-tracker and inspection-slot blocks.
 */

const ACTION_FAILED = 'Something went wrong. Please try again.';
const COPIED_FOR_MS = 3000;

/** What a server action may return. `error` is shown to the person. */
interface ITrackerActionResult {
  error?: string;
}

/**
 * Runs one server action at a time: which one is pending, the error to show, and `onDone` only
 * after a success. A second click while one is running does nothing.
 */
function useTrackerAction() {
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);

  const run = useCallback(
    async <TResult,>(
      name: string,
      action: () => TResult | Promise<TResult>,
      onDone?: (result: TResult) => void,
    ) => {
      if (busy.current) return;
      busy.current = true;
      setPending(name);
      setError(null);
      try {
        const result = await action();
        const message = (result as ITrackerActionResult | undefined)?.error;
        if (message) setError(message);
        else onDone?.(result);
      } catch {
        setError(ACTION_FAILED);
      } finally {
        busy.current = false;
        setPending(null);
      }
    },
    [],
  );

  return { pending, error, setError, run };
}

/** Link above the page content. */
function TrackerBackLink({ className, children = 'Back', ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      prefixIcon={<ArrowLeft aria-hidden className='rtl:rotate-180' />}
      className={cn('mobile:min-h-11', className)}
      {...props}
    >
      {children}
    </Link>
  );
}

interface IReferenceNumberProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** What the number is, such as "Application ID". */
  label: string;
  value: string;
}

/** A reference number as selectable text, with a button that copies it. */
function ReferenceNumber({ className, label, value, ...props }: IReferenceNumberProps) {
  const [message, setMessage] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleCopy = async () => {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(value);
      setMessage('Copied');
      timer.current = setTimeout(() => setMessage(''), COPIED_FOR_MS);
    } catch {
      setMessage('Could not copy. Select the number to copy it.');
    }
  };

  return (
    <div className={cn('flex flex-wrap items-center gap-x-2', className)} {...props}>
      <Body2 className='m-0 min-w-0 tracking-normal break-words text-neutral-700'>
        {`${label} · ${value}`}
      </Body2>
      <Button
        type='button'
        iconButton
        size='s'
        variant='text'
        color='neutral'
        aria-label={`Copy ${label}`}
        className='mobile:size-11'
        onClick={handleCopy}
      >
        <Copy aria-hidden />
      </Button>
      <Label2 role='status' className='tracking-normal text-neutral-700'>
        {message}
      </Label2>
    </div>
  );
}

type TTrackerTone = 'neutral' | 'primary' | 'warning' | 'success' | 'error' | 'info';

const SUMMARY_TONES: Record<TTrackerTone, string> = {
  neutral: 'bg-neutral-0 border-neutral-200',
  primary: 'bg-primary-50 border-primary-300',
  warning: 'bg-warning-50 border-warning-border',
  success: 'bg-success-50 border-success-border',
  error: 'bg-error-50 border-error-border',
  info: 'bg-info-50 border-info-border',
};

interface ITrackerSla {
  /** Share of the time limit used, 0 to 100. */
  value: number;
  /** The time left in words, such as "8 days left". */
  label: string;
  status?: TSlaStatus;
}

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

const NOTICE_BORDERS = {
  info: 'border-info-border',
  success: 'border-success-border',
  warning: 'border-warning-border',
  error: 'border-error-border',
} as const;

interface ITrackerNoticeProps
  extends Omit<ComponentProps<typeof Alert>, 'title' | 'type' | 'layout' | 'status'> {
  status: keyof typeof NOTICE_BORDERS;
  title: ReactNode;
}

/** Tinted message at the top of a tracker. Set `live` when it appears after an action. */
function TrackerNotice({ className, status, title, children, ...props }: ITrackerNoticeProps) {
  return (
    <Alert
      type='system'
      status={status}
      className={cn(
        'items-start gap-2 rounded-lg border px-4 max-md:flex-nowrap',
        NOTICE_BORDERS[status],
        className,
      )}
      {...props}
    >
      <div className='flex min-w-0 flex-1 flex-col gap-1 break-words'>
        <AlertTitle className='font-semibold'>{title}</AlertTitle>
        {children && <AlertDescription>{children}</AlertDescription>}
      </div>
    </Alert>
  );
}

/** Bordered box for one group of facts. */
function TrackerCard({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'bg-neutral-0 flex flex-col gap-3 rounded-lg border border-neutral-200 p-4',
        className,
      )}
      {...props}
    />
  );
}

interface ITrackerFact {
  label: string;
  value: ReactNode;
}

interface ITrackerFactsProps extends Omit<ComponentProps<'dl'>, 'children'> {
  /** Rows without a value are left out. */
  facts: ITrackerFact[];
}

/** Labels and values, one row each. */
function TrackerFacts({ className, facts, ...props }: ITrackerFactsProps) {
  return (
    <dl className={cn('m-0 flex flex-col gap-3', className)} {...props}>
      {facts
        .filter(({ value }) => value !== undefined && value !== null && value !== '')
        .map(({ label, value }) => (
          <div key={label} className='flex flex-wrap items-baseline justify-between gap-x-4'>
            <dt className='text-sm leading-5 text-neutral-700'>{label}</dt>
            <dd className='text-neutral m-0 min-w-0 text-sm leading-5 font-semibold break-words'>
              {value}
            </dd>
          </div>
        ))}
    </dl>
  );
}

interface ITrackerStage {
  title: string;
  /** Date and time in words. Say when it is an estimate, such as "Expected 22 Apr 2026". */
  date: string;
  status: TJourneyTimelineStatus;
  description?: string;
  /** Deadline or sub-status, such as "11 days remaining". */
  note?: string;
}

interface ITrackerTimelineProps extends Omit<ComponentProps<'section'>, 'title' | 'children'> {
  title: string;
  stages: ITrackerStage[];
  description?: string;
}

/** Every stage with its date and state. */
function TrackerTimeline({
  className,
  title,
  stages,
  description,
  ...props
}: ITrackerTimelineProps) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className={cn('flex flex-col gap-4', className)} {...props}>
      <div className='flex flex-col gap-1'>
        <SectionTitle id={titleId}>{title}</SectionTitle>
        {description && <Body2 className='m-0 text-neutral-700'>{description}</Body2>}
      </div>
      <JourneyTimeline aria-labelledby={titleId}>
        {stages.map(stage => (
          <JourneyTimelineItem key={stage.title} status={stage.status}>
            <JourneyTimelineCard header={<JourneyTimelineDate>{stage.date}</JourneyTimelineDate>}>
              <JourneyTimelineTitle>{stage.title}</JourneyTimelineTitle>
              {stage.description && (
                <JourneyTimelineDescription>{stage.description}</JourneyTimelineDescription>
              )}
              {stage.note && <JourneyTimelineNote>{stage.note}</JourneyTimelineNote>}
            </JourneyTimelineCard>
          </JourneyTimelineItem>
        ))}
      </JourneyTimeline>
    </section>
  );
}

/** Full-width buttons and links that end a tracker page. The main one comes first. */
function TrackerActions({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn('mobile:[&>*]:min-h-11 flex flex-col gap-3 [&>*]:w-full', className)}
      {...props}
    />
  );
}

type TApplicationStatus = 'under-review' | 'action-needed' | 'rejected' | 'delayed' | 'approved';

interface IApplicationStatusConfig {
  label: string;
  tone: TTrackerTone;
  notice: ITrackerNoticeProps['status'];
  /** Default text of the button. A state without one has no button. */
  action?: string;
  actionStyle?: Pick<ComponentProps<typeof Button>, 'variant' | 'color'>;
  /** Whether the contact link shows. */
  contact?: boolean;
}

const APPLICATION_STATUSES: Record<TApplicationStatus, IApplicationStatusConfig> = {
  'under-review': { label: 'Under review', tone: 'neutral', notice: 'info' },
  'action-needed': {
    label: 'Action needed',
    tone: 'warning',
    notice: 'warning',
    action: 'Upload documents',
  },
  rejected: {
    label: 'Rejected',
    tone: 'error',
    notice: 'error',
    action: 'Reapply',
    contact: true,
  },
  delayed: {
    label: 'Delayed',
    tone: 'info',
    notice: 'info',
    action: 'Escalate this application',
    actionStyle: { variant: 'outline', color: 'danger' },
  },
  approved: {
    label: 'Approved',
    tone: 'success',
    notice: 'success',
    action: 'Download certificate',
    contact: true,
  },
};

interface ITrackerMessage {
  title: string;
  description?: ReactNode;
  /** What to do, in order. */
  steps?: string[];
}

interface IApplicationTrackerProps
  extends Pick<IFlowShellProps, 'layout' | 'aside' | 'header' | 'footer' | 'className'> {
  /** Name of the service or certificate. The page heading. */
  serviceName: string;
  applicationId: string;
  status: TApplicationStatus;
  stages: ITrackerStage[];
  /** Time left. Leave it out once the application is decided. */
  sla?: ITrackerSla;
  /** The reason for the state, or what the person has to do. */
  notice?: ITrackerMessage;
  /**
   * The one action of the state: upload, reapply, escalate or download. Return `error` to show
   * a message. Without it there is no button. "Under review" never has one.
   */
  onAction?: (
    status: TApplicationStatus,
  ) => ITrackerActionResult | void | Promise<ITrackerActionResult | void>;
  /** Replaces the default text of the button. */
  actionLabel?: string;
  /** Office page or `tel:` link, shown when the application is approved or rejected. */
  contactHref?: string;
  contactLabel?: string;
  backHref?: string;
}

/**
 * Where an application stands: its state, the time left, every stage with its date, and the next
 * thing to do.
 */
function ApplicationTracker({
  serviceName,
  applicationId,
  status,
  stages,
  sla,
  notice,
  onAction,
  actionLabel,
  contactHref,
  contactLabel = 'Contact the office',
  backHref,
  ...shellProps
}: IApplicationTrackerProps) {
  const { pending, error, run } = useTrackerAction();
  const config = APPLICATION_STATUSES[status];
  const hasAction = Boolean(config.action && onAction);
  const hasContact = Boolean(config.contact && contactHref);

  const handleAction = () => {
    if (onAction) void run('action', () => onAction(status));
  };

  return (
    <FlowShell {...shellProps}>
      {backHref && <TrackerBackLink href={backHref} />}
      {notice && (
        <TrackerNotice status={config.notice} title={notice.title}>
          {(notice.description || notice.steps) && (
            <>
              {notice.description}
              {notice.steps && (
                <ol className='mt-2 mb-0 list-decimal ps-5'>
                  {notice.steps.map(step => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              )}
            </>
          )}
        </TrackerNotice>
      )}
      <TrackerSummary
        title={serviceName}
        referenceLabel='Application ID'
        reference={applicationId}
        status={config.label}
        statusTone={config.tone}
        sla={sla}
      />
      <TrackerTimeline
        title='Application journey'
        description='Every step from submission to issue'
        stages={stages}
      />
      {error && <TrackerNotice live status='error' statusLabel={false} title={error} />}
      {(hasAction || hasContact) && (
        <TrackerActions>
          {hasAction && (
            <Button
              type='button'
              loading={pending !== null}
              onClick={handleAction}
              {...config.actionStyle}
            >
              {actionLabel ?? config.action}
            </Button>
          )}
          {hasContact && (
            <Button asChild variant='outline'>
              <a href={contactHref}>{contactLabel}</a>
            </Button>
          )}
        </TrackerActions>
      )}
    </FlowShell>
  );
}

export type {
  IApplicationTrackerProps,
  ITrackerActionResult,
  ITrackerFact,
  ITrackerMessage,
  ITrackerSla,
  ITrackerStage,
  TApplicationStatus,
  TTrackerTone,
};
export {
  ApplicationTracker,
  ReferenceNumber,
  TrackerActions,
  TrackerBackLink,
  TrackerCard,
  TrackerFacts,
  TrackerNotice,
  TrackerSummary,
  TrackerTimeline,
  useTrackerAction,
};
