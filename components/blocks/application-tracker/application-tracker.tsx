'use client';

import { ComponentProps, ReactNode } from 'react';

import {
  TrackerActions,
  TrackerBackLink,
} from '@/components/blocks/application-tracker/tracker-card';
import {
  type ITrackerNoticeProps,
  TrackerNotice,
} from '@/components/blocks/application-tracker/tracker-notice';
import { TrackerSummary } from '@/components/blocks/application-tracker/tracker-summary';
import { TrackerTimeline } from '@/components/blocks/application-tracker/tracker-timeline';
import { FlowShell, type IFlowShellProps } from '@/components/blocks/portal-shell/flow-shell';
import { useAction } from '@/components/blocks/portal-shell/use-action';
import { Button } from '@/components/ui/button';

import type {
  ITrackerActionResult,
  ITrackerSla,
  ITrackerStage,
  TTrackerTone,
} from '@/components/blocks/application-tracker/types';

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
  const { pending, error, run } = useAction();
  const config = APPLICATION_STATUSES[status];
  const hasAction = Boolean(config.action && onAction);
  const hasContact = Boolean(config.contact && contactHref);

  const handleAction = () => {
    if (onAction) void run(() => onAction(status));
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
            <Button type='button' loading={pending} onClick={handleAction} {...config.actionStyle}>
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

export type { IApplicationTrackerProps, ITrackerMessage, TApplicationStatus };
export { ApplicationTracker };
