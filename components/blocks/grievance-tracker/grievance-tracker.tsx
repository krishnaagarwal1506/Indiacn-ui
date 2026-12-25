'use client';

import { CircleCheck, Hourglass, RotateCcw, TrendingUp, UserCheck } from 'lucide-react';
import { ReactNode, useId, useState } from 'react';

import { ReferenceNumber } from '@/components/blocks/application-tracker/reference-number';
import {
  TrackerActions,
  TrackerBackLink,
  TrackerCard,
} from '@/components/blocks/application-tracker/tracker-card';
import { TrackerFacts } from '@/components/blocks/application-tracker/tracker-facts';
import { TrackerNotice } from '@/components/blocks/application-tracker/tracker-notice';
import { TrackerSummary } from '@/components/blocks/application-tracker/tracker-summary';
import { TrackerTimeline } from '@/components/blocks/application-tracker/tracker-timeline';
import { OfficerCard } from '@/components/blocks/grievance-tracker/officer-card';
import { ReopenForm } from '@/components/blocks/grievance-tracker/reopen-form';
import {
  FlowHeader,
  FlowShell,
  type IFlowShellProps,
} from '@/components/blocks/portal-shell/flow-shell';
import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { useAction } from '@/components/blocks/portal-shell/use-action';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Body2 } from '@/components/ui/typography';

import type {
  ITrackerActionResult,
  ITrackerSla,
  ITrackerStage,
  TTrackerTone,
} from '@/components/blocks/application-tracker/types';
import type { IGrievanceOfficer } from '@/components/blocks/grievance-tracker/types';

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

const DEFAULT_REASONS = ['Not resolved', 'Wrong details', 'Other'];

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
  reopenReasons = DEFAULT_REASONS,
  reopenNote,
  initialView,
  backHref,
  ...shellProps
}: IGrievanceTrackerProps) {
  const [chosen, setChosen] = useState<TGrievanceView | null>(initialView ?? null);
  const [moved, setMoved] = useState(false);
  const [rating, setRating] = useState<number | null>(null);
  const { pending, error, setError, run } = useAction();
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
    setError(undefined);
    setMoved(true);
    setChosen(next);
  };
  const handleTab = (next: string) => setChosen(next as TGrievanceTab);
  const handleStartReopen = () => open('reopen');
  const handleShowGrievance = () => open(null);
  const handleSatisfied = async () => {
    if (onSatisfied && (await run(() => onSatisfied({ rating })))) open('satisfied');
  };
  const handleReopen = async (reason: string, remarks: string) => {
    if (onReopen && (await run(() => onReopen({ reason, remarks, rating })))) open('reopen-sent');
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
            pending={pending}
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
                    loading={pending}
                    onClick={handleSatisfied}
                  >
                    Yes, satisfied
                  </Button>
                )}
                {onReopen && (
                  <Button
                    type='button'
                    variant='outline'
                    disabled={pending}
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
  IGrievanceReopen,
  IGrievanceTrackerProps,
  TGrievanceStatus,
  TGrievanceView,
};
export { GrievanceTracker };
