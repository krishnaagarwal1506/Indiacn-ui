'use client';

import { CircleCheck, Hourglass, RotateCcw, TrendingUp, UserCheck } from 'lucide-react';
import { ChangeEvent, FormEvent, ReactNode, useId, useState } from 'react';

import {
  type ITrackerActionResult,
  type ITrackerSla,
  type ITrackerStage,
  ReferenceNumber,
  TrackerActions,
  TrackerBackLink,
  TrackerCard,
  TrackerFacts,
  TrackerNotice,
  TrackerSummary,
  TrackerTimeline,
  type TTrackerTone,
  useTrackerAction,
} from '@/components/blocks/application-tracker';
import {
  FlowHeader,
  FlowShell,
  type IFlowShellProps,
  SectionTitle,
} from '@/components/blocks/portal-shell';
import { Button } from '@/components/ui/button';
import {
  EscalationLevel,
  EscalationLevels,
  EscalationPath,
  EscalationPathDescription,
  EscalationPathTitle,
  type TEscalationStatus,
} from '@/components/ui/escalation-path';
import { FeedbackRating } from '@/components/ui/feedback-widget';
import { FormField } from '@/components/ui/form-field';
import { Link } from '@/components/ui/link';
import { Select } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Body2 } from '@/components/ui/typography';

/*
 * UX4G 3.4 Status Tracker / Grievance Status Tracker. UX4G draws six separate pages; here the
 * overview, timeline, officer and escalation pages are tabs of one page, and a resolved
 * grievance asks for feedback, which leads to the reopen form.
 */

const REMARKS_MAX = 500;

type TGrievanceStatus = 'in-progress' | 'assigned' | 'escalated' | 'resolved' | 'reopened';

interface IGrievanceStatusConfig {
  label: string;
  tone: TTrackerTone;
  icon: ReactNode;
}

const GRIEVANCE_STATUSES: Record<TGrievanceStatus, IGrievanceStatusConfig> = {
  'in-progress': { label: 'In progress', tone: 'warning', icon: <Hourglass aria-hidden /> },
  assigned: { label: 'Assigned', tone: 'primary', icon: <UserCheck aria-hidden /> },
  escalated: { label: 'Escalated', tone: 'warning', icon: <TrendingUp aria-hidden /> },
  resolved: { label: 'Resolved', tone: 'success', icon: <CircleCheck aria-hidden /> },
  reopened: { label: 'Reopened', tone: 'warning', icon: <RotateCcw aria-hidden /> },
};

type TGrievanceTab = 'overview' | 'timeline' | 'officer' | 'escalation';
type TGrievanceView = TGrievanceTab | 'feedback' | 'reopen' | 'satisfied' | 'reopen-sent';

/** Whether a view is one of the tabs of an open grievance. */
const isTab = (view: TGrievanceView): view is TGrievanceTab =>
  view === 'overview' || view === 'timeline' || view === 'officer' || view === 'escalation';

interface IGrievance {
  title: string;
  id: string;
  category: string;
  lodgedOn: string;
  /** Office the grievance is about. */
  against: string;
  currentStage: string;
}

interface IGrievanceOfficer {
  /** Designation, such as "District Grievance Officer". */
  role: string;
  office: string;
  contact?: string;
  /** Makes `contact` a link, such as `tel:` or `mailto:`. */
  contactHref?: string;
  since?: string;
  /** Small print, such as the portal's rule on naming officers. */
  note?: string;
}

interface IGrievanceLevel {
  officer: string;
  status: TEscalationStatus;
  office?: string;
  due?: string;
  note?: string;
  /** Replaces the text of the state tag. */
  statusLabel?: string;
}

interface IGrievanceFeedback {
  /** 1 to 5, or `null` when it was skipped. */
  rating: number | null;
}

interface IGrievanceReopen extends IGrievanceFeedback {
  reason: string;
  remarks: string;
}

type TGrievanceResult = ITrackerActionResult | void;

const NO_REASONS: string[] = [];

interface IGrievanceTrackerProps
  extends Pick<IFlowShellProps, 'layout' | 'aside' | 'header' | 'footer' | 'className'> {
  grievance: IGrievance;
  status: TGrievanceStatus;
  stages: ITrackerStage[];
  /** Time left. Leave it out once the grievance is resolved. */
  sla?: ITrackerSla;
  /** Adds the Officer tab. */
  officer?: IGrievanceOfficer;
  /** Lowest level first. Adds the Escalation tab. */
  levels?: IGrievanceLevel[];
  /** When a grievance moves up a level. */
  escalationNote?: string;
  /** What was done, shown when the grievance is resolved. */
  resolution?: string;
  /** Called with "Yes, satisfied". Return `error` to show a message. */
  onSatisfied?: (feedback: IGrievanceFeedback) => TGrievanceResult | Promise<TGrievanceResult>;
  /** Called by the reopen form. Without it a resolved grievance cannot be reopened. */
  onReopen?: (request: IGrievanceReopen) => TGrievanceResult | Promise<TGrievanceResult>;
  /** Choices in the reopen form. */
  reopenReasons?: string[];
  /** Until when it can be reopened. */
  reopenNote?: string;
  /** View to open with. Views that do not fit `status` are ignored. */
  initialView?: TGrievanceView;
  backHref?: string;
}

interface IOfficerCardProps {
  officer: IGrievanceOfficer;
}

/** The officer by designation, with the office and its contact. */
function OfficerCard({ officer }: IOfficerCardProps) {
  const { role, office, contact, contactHref, since, note } = officer;

  return (
    <TrackerCard>
      <div className='flex flex-col gap-1'>
        <SectionTitle className='text-base'>Assigned officer</SectionTitle>
        <Body2 className='text-neutral m-0 font-semibold'>{role}</Body2>
        <Body2 className='m-0 text-neutral-700'>{office}</Body2>
      </div>
      <TrackerFacts
        facts={[
          {
            label: 'Office contact',
            value:
              contact && contactHref ? (
                <Link size='s' underline='always' href={contactHref}>
                  {contact}
                </Link>
              ) : (
                contact
              ),
          },
          { label: 'Handling since', value: since },
        ]}
      />
      {note && <Body2 className='m-0 text-neutral-700'>{note}</Body2>}
    </TrackerCard>
  );
}

interface IReopenFormProps {
  reasons: string[];
  pending: boolean;
  error: string | null;
  onSubmit: (reason: string, remarks: string) => void;
  onCancel: () => void;
}

/** Reason and remarks. Nothing is sent until "Confirm reopen". */
function ReopenForm({ reasons, pending, error, onSubmit, onCancel }: IReopenFormProps) {
  const [reason, setReason] = useState('');
  const [remarks, setRemarks] = useState('');
  const [showError, setShowError] = useState(false);
  const reasonId = useId();
  const invalid = showError && !reason;

  const handleReason = (event: ChangeEvent<HTMLSelectElement>) => setReason(event.target.value);
  const handleRemarks = (event: ChangeEvent<HTMLTextAreaElement>) => setRemarks(event.target.value);
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!reason) {
      setShowError(true);
      document.getElementById(reasonId)?.focus();
      return;
    }
    onSubmit(reason, remarks.trim());
  };

  return (
    <form noValidate onSubmit={handleSubmit} className='flex flex-col gap-6'>
      <FormField
        required
        label='Reason for reopening'
        status={invalid ? 'error' : 'default'}
        helpText={invalid && 'Choose a reason.'}
      >
        <Select id={reasonId} placeholder='Choose a reason' value={reason} onChange={handleReason}>
          {reasons.map(option => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </Select>
      </FormField>
      <FormField optional label='Additional remarks'>
        <Textarea
          showCount
          size='s'
          maxLength={REMARKS_MAX}
          value={remarks}
          onChange={handleRemarks}
          placeholder='Describe why the issue needs to be reopened'
        />
      </FormField>
      {error && <TrackerNotice live status='error' statusLabel={false} title={error} />}
      <TrackerActions>
        <Button type='submit' loading={pending}>
          Confirm reopen
        </Button>
        <Button type='button' variant='text' disabled={pending} onClick={onCancel}>
          Cancel
        </Button>
      </TrackerActions>
    </form>
  );
}

/**
 * Follows a grievance from lodging to resolution: the details, every update, the officer and the
 * escalation path, then feedback and a way to reopen it.
 */
function GrievanceTracker({
  grievance,
  status,
  stages,
  sla,
  officer,
  levels,
  escalationNote = 'Your grievance moves up a level if it is not resolved in time.',
  resolution,
  onSatisfied,
  onReopen,
  reopenReasons = NO_REASONS,
  reopenNote,
  initialView,
  backHref,
  ...shellProps
}: IGrievanceTrackerProps) {
  const [chosen, setChosen] = useState<TGrievanceView | null>(initialView ?? null);
  const [moved, setMoved] = useState(false);
  const [rating, setRating] = useState<number | null>(null);
  const { pending, error, setError, run } = useTrackerAction();
  const pathTitleId = useId();
  const feedbackTitleId = useId();

  const isResolved = status === 'resolved';
  const isSent = chosen === 'satisfied' || chosen === 'reopen-sent';
  const view: TGrievanceView = (() => {
    if (chosen && isSent) return chosen;
    if (isResolved) return chosen === 'reopen' && onReopen ? 'reopen' : 'feedback';
    if (!chosen || !isTab(chosen)) return 'overview';
    if (chosen === 'officer' && !officer) return 'overview';
    if (chosen === 'escalation' && !levels?.length) return 'overview';

    return chosen;
  })();

  const open = (next: TGrievanceView | null) => {
    setError(null);
    setMoved(true);
    setChosen(next);
  };
  const handleTab = (next: string) => setChosen(next as TGrievanceTab);
  const handleStartReopen = () => open('reopen');
  const handleShowGrievance = () => open(null);
  const handleSatisfied = () => {
    if (onSatisfied)
      void run(
        'satisfied',
        () => onSatisfied({ rating }),
        () => open('satisfied'),
      );
  };
  const handleReopen = (reason: string, remarks: string) => {
    if (!onReopen) return;
    void run(
      'reopen',
      () => onReopen({ reason, remarks, rating }),
      () => open('reopen-sent'),
    );
  };

  const { label, tone, icon } = GRIEVANCE_STATUSES[status];
  const summary = (
    <TrackerSummary
      title={grievance.title}
      referenceLabel='Grievance ID'
      reference={grievance.id}
      status={label}
      statusTone={tone}
      statusIcon={icon}
      tone={tone}
      sla={sla}
      headingLevel={view === 'reopen' ? 2 : 1}
      focusOnMount={moved && view !== 'reopen'}
    />
  );
  const timeline = (
    <TrackerTimeline
      title='Grievance journey'
      description='Every update from lodging to resolution'
      stages={stages}
    />
  );

  const renderView = () => {
    if (view === 'satisfied' || view === 'reopen-sent') {
      const isReopened = view === 'reopen-sent';

      return (
        <>
          <FlowHeader
            focusOnMount={moved}
            tone='success'
            title={isReopened ? 'Grievance reopened' : 'Thank you for your feedback'}
            description={
              isReopened
                ? 'An officer will look at it again. Use the same grievance ID to follow it.'
                : 'We have recorded that you are satisfied with the resolution.'
            }
          />
          <ReferenceNumber label='Grievance ID' value={grievance.id} className='justify-center' />
          {isReopened && !isResolved && (
            <TrackerActions>
              <Button type='button' onClick={handleShowGrievance}>
                View grievance
              </Button>
            </TrackerActions>
          )}
        </>
      );
    }

    if (view === 'reopen') {
      return (
        <>
          <FlowHeader focusOnMount={moved} title='Reopen this grievance' description={reopenNote} />
          {summary}
          <ReopenForm
            reasons={reopenReasons}
            pending={pending !== null}
            error={error}
            onSubmit={handleReopen}
            onCancel={handleShowGrievance}
          />
        </>
      );
    }

    if (view === 'feedback') {
      return (
        <>
          {resolution && <TrackerNotice status='success' title={resolution} />}
          {summary}
          {timeline}
          {(onSatisfied || onReopen) && (
            <section aria-labelledby={feedbackTitleId} className='flex flex-col gap-4'>
              <SectionTitle id={feedbackTitleId}>
                Are you satisfied with the resolution?
              </SectionTitle>
              <div className='flex flex-col gap-2'>
                <Body2 className='m-0 text-neutral-700'>
                  Rate how we handled your grievance (optional)
                </Body2>
                <FeedbackRating value={rating} onChange={setRating} className='flex-wrap' />
              </div>
              {error && <TrackerNotice live status='error' statusLabel={false} title={error} />}
              <TrackerActions>
                {onSatisfied && (
                  <Button
                    type='button'
                    variant='outline'
                    loading={pending !== null}
                    onClick={handleSatisfied}
                  >
                    Yes, satisfied
                  </Button>
                )}
                {onReopen && (
                  <Button
                    type='button'
                    variant='outline'
                    disabled={pending !== null}
                    onClick={handleStartReopen}
                  >
                    No, reopen
                  </Button>
                )}
              </TrackerActions>
              {onReopen && reopenNote && (
                <Body2 className='m-0 text-center text-neutral-700'>{reopenNote}</Body2>
              )}
            </section>
          )}
        </>
      );
    }

    return (
      <>
        {summary}
        <Tabs value={view} onValueChange={handleTab}>
          <TabsList
            aria-label='Grievance'
            className='mobile:[&>button]:h-11 mobile:[&>button]:px-2 mobile:[&>button]:text-sm'
          >
            <TabsTrigger value='overview'>Overview</TabsTrigger>
            <TabsTrigger value='timeline'>Timeline</TabsTrigger>
            {officer && <TabsTrigger value='officer'>Officer</TabsTrigger>}
            {levels && levels.length > 0 && (
              <TabsTrigger value='escalation'>Escalation</TabsTrigger>
            )}
          </TabsList>
          <TabsContent value='overview'>
            <TrackerCard>
              <SectionTitle className='text-base'>Grievance details</SectionTitle>
              <TrackerFacts
                facts={[
                  { label: 'Category', value: grievance.category },
                  { label: 'Lodged on', value: grievance.lodgedOn },
                  { label: 'Against', value: grievance.against },
                  { label: 'Current stage', value: grievance.currentStage },
                ]}
              />
            </TrackerCard>
          </TabsContent>
          <TabsContent value='timeline'>{timeline}</TabsContent>
          {officer && (
            <TabsContent value='officer' className='flex flex-col gap-6'>
              <OfficerCard officer={officer} />
              {timeline}
            </TabsContent>
          )}
          {levels && levels.length > 0 && (
            <TabsContent value='escalation' className='flex flex-col gap-6'>
              <EscalationPath>
                <EscalationPathTitle id={pathTitleId} aria-level={2}>
                  Escalation path
                </EscalationPathTitle>
                <EscalationPathDescription>{escalationNote}</EscalationPathDescription>
                <EscalationLevels aria-labelledby={pathTitleId}>
                  {levels.map(({ note, ...level }, index) => (
                    <EscalationLevel key={level.officer} level={index + 1} {...level}>
                      {note}
                    </EscalationLevel>
                  ))}
                </EscalationLevels>
              </EscalationPath>
              {timeline}
            </TabsContent>
          )}
        </Tabs>
      </>
    );
  };

  return (
    <FlowShell {...shellProps}>
      {backHref && <TrackerBackLink href={backHref} />}
      {/* The key makes a new view mount, so its heading can take focus. */}
      <div key={isTab(view) ? 'tabs' : view} className='flex flex-col gap-6'>
        {renderView()}
      </div>
    </FlowShell>
  );
}

export type {
  IGrievance,
  IGrievanceFeedback,
  IGrievanceLevel,
  IGrievanceOfficer,
  IGrievanceReopen,
  IGrievanceTrackerProps,
  TGrievanceStatus,
  TGrievanceView,
};
export { GrievanceTracker };
