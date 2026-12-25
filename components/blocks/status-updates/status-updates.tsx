'use client';

import { RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { ReactNode, useCallback, useState } from 'react';

import { PortalShell } from '@/components/blocks/portal-shell/portal-shell';
import { PageTitle, SectionTitle } from '@/components/blocks/portal-shell/titles';
import { Alert, AlertDescription, AlertFooter, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  JourneyTimeline,
  JourneyTimelineCard,
  JourneyTimelineContainer,
  JourneyTimelineDate,
  JourneyTimelineDescription,
  JourneyTimelineItem,
  JourneyTimelineTitle,
  type TJourneyTimelineStatus,
} from '@/components/ui/journey-timeline';
import { SlaBadge, SlaLinear, type TSlaStatus } from '@/components/ui/sla-progress';
import { Tag } from '@/components/ui/tag';
import { Body2 } from '@/components/ui/typography';

type TStatusConnection = 'live' | 'reconnecting' | 'offline';

const CONNECTIONS = {
  live: { label: 'Live updates on', color: 'success', Icon: Wifi },
  reconnecting: { label: 'Reconnecting', color: 'warning', Icon: RefreshCw },
  offline: { label: 'Live updates paused', color: 'error', Icon: WifiOff },
} as const;

const GENERIC_ERROR = 'We could not get the latest status. Please try again.';

interface IStatusStep {
  title: string;
  /** Date as shown. Say when it is an estimate, such as "22 Apr 2026 (Est)". */
  date: string;
  status?: TJourneyTimelineStatus;
  description?: string;
  /** Time left for the step, with its state in words. */
  deadline?: { label: string; statusLabel: string; status?: TSlaStatus };
}

interface IStatusUpdate {
  /** Change it for every new update, so a closed one does not hide the next. */
  id: string;
  title: string;
  description?: string;
}

interface IStatusUpdatesProps {
  /** Name of the service, used as the page heading. */
  serviceName: string;
  applicationId: string;
  steps: IStatusStep[];
  /** State of the app's live connection (WebSocket, server-sent events or polling). */
  connection: TStatusConnection;
  /** When the data on the page was last received, as shown to the person. */
  lastUpdated: string;
  /** Share of the time limit used (0 to 100) and the time left in words. */
  sla?: { value: number; label: string; status?: TSlaStatus };
  /** The newest update. It is announced politely and never takes focus. */
  update?: IStatusUpdate | null;
  onUpdateDismiss?: (id: string) => void;
  /** Fetches the status again. Shown when the connection is offline. Return `{ error }` if it fails. */
  onRefresh?: () => void | { error?: string } | Promise<void | { error?: string }>;
  /** Replaces the default portal header. */
  header?: ReactNode;
}

/** Status page of one application that keeps itself up to date and says when it cannot. */
function StatusUpdates({
  serviceName,
  applicationId,
  steps,
  connection,
  lastUpdated,
  sla,
  update,
  onUpdateDismiss,
  onRefresh,
  header,
}: IStatusUpdatesProps) {
  const [dismissedId, setDismissedId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { label, color, Icon } = CONNECTIONS[connection];
  const shownUpdate = update && update.id !== dismissedId ? update : null;

  const handleDismiss = useCallback(() => {
    if (!update) return;
    setDismissedId(update.id);
    onUpdateDismiss?.(update.id);
  }, [update, onUpdateDismiss]);

  const handleRefresh = useCallback(async () => {
    if (!onRefresh || refreshing) return;
    setRefreshing(true);
    setError(null);
    try {
      const result = await onRefresh();
      if (result?.error) setError(result.error);
    } catch {
      setError(GENERIC_ERROR);
    } finally {
      setRefreshing(false);
    }
  }, [onRefresh, refreshing]);

  return (
    <PortalShell header={header} mainClassName='flex flex-col gap-5'>
      <div className='bg-neutral-0 mobile:p-4 flex flex-col gap-5 rounded-xl border border-neutral-300 p-5'>
        <div className='flex flex-wrap items-start justify-between gap-3'>
          <div className='flex min-w-0 flex-col gap-1'>
            <PageTitle className='break-words'>{serviceName}</PageTitle>
            <Body2 className='m-0 break-words text-neutral-700'>
              Application ID: {applicationId}
            </Body2>
          </div>
          <div className='mobile:items-start flex flex-col items-end gap-1'>
            <div role='status'>
              <Tag color={color}>
                <Icon
                  aria-hidden
                  className={
                    connection === 'reconnecting' ? 'animate-spin motion-reduce:animate-none' : ''
                  }
                />
                {label}
              </Tag>
            </div>
            <Body2 className='m-0 text-neutral-700'>Last updated {lastUpdated}</Body2>
          </div>
        </div>
        {sla && (
          <SlaLinear
            title='Time used'
            hint={sla.label}
            value={sla.value}
            status={sla.status}
            shape='rounded'
          />
        )}
      </div>

      {connection === 'offline' && (
        <Alert live status='warning' className='w-full max-w-full'>
          <AlertTitle>This page may be out of date</AlertTitle>
          <AlertDescription>
            {onRefresh
              ? 'We lost the live connection. Refresh to see the latest status of your application.'
              : 'We lost the live connection. Reload the page to see the latest status of your application.'}
          </AlertDescription>
          {onRefresh && (
            <AlertFooter>
              <Button loading={refreshing} onClick={handleRefresh} className='mobile:min-h-11'>
                Refresh status
              </Button>
            </AlertFooter>
          )}
        </Alert>
      )}
      {error && connection === 'offline' && (
        <Alert live status='error' className='w-full max-w-full'>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <JourneyTimelineContainer className='mobile:p-4'>
        <div className='flex flex-col gap-1'>
          <SectionTitle>Application journey</SectionTitle>
          <Body2 className='m-0 text-neutral-700'>Every step from submission to issuance</Body2>
        </div>
        <JourneyTimeline aria-label={`${serviceName} journey`}>
          {steps.map(({ title, date, status, description, deadline }) => (
            <JourneyTimelineItem key={title} status={status}>
              <JourneyTimelineCard header={<JourneyTimelineDate>{date}</JourneyTimelineDate>}>
                <JourneyTimelineTitle>{title}</JourneyTimelineTitle>
                {description && (
                  <JourneyTimelineDescription>{description}</JourneyTimelineDescription>
                )}
                {deadline && (
                  <SlaBadge
                    shape='pill'
                    label={deadline.label}
                    statusLabel={deadline.statusLabel}
                    status={deadline.status}
                  />
                )}
              </JourneyTimelineCard>
            </JourneyTimelineItem>
          ))}
        </JourneyTimeline>
      </JourneyTimelineContainer>

      {/* Always mounted, so an update that arrives later is announced. */}
      <div
        role='status'
        className='mobile:inset-x-3 mobile:bottom-3 mobile:w-auto pointer-events-none fixed right-5 bottom-5 z-40 w-[27rem]'
      >
        {shownUpdate && (
          <Alert
            open
            dismissible
            statusLabel='Status update'
            closeLabel='Close status update'
            onOpenChange={handleDismiss}
            className='pointer-events-auto w-full max-w-full'
          >
            <AlertTitle>{shownUpdate.title}</AlertTitle>
            {shownUpdate.description && (
              <AlertDescription>{shownUpdate.description}</AlertDescription>
            )}
          </Alert>
        )}
      </div>
    </PortalShell>
  );
}

export type { IStatusStep, IStatusUpdate, IStatusUpdatesProps, TStatusConnection };
export { StatusUpdates };
