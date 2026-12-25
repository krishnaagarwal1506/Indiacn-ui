'use client';

import { useCallback, useState } from 'react';

import { STEPS, SLA, UPDATE } from '@/components/blocks/status-updates/data';
import {
  StatusUpdates,
  type TStatusConnection,
} from '@/components/blocks/status-updates/status-updates';

export { default as StatusUpdatesInApp } from '@/components/blocks/status-updates/page';

interface IDemoProps {
  connection: TStatusConnection;
  withUpdate?: boolean;
}

function UpdatesDemo({ connection: initial, withUpdate = false }: IDemoProps) {
  const [connection, setConnection] = useState(initial);
  const handleRefresh = useCallback(() => setConnection('live'), []);

  return (
    <StatusUpdates
      serviceName='Income Certificate'
      applicationId='INC-2026-MH-04127'
      steps={STEPS}
      sla={SLA}
      connection={connection}
      lastUpdated='11 Apr 2026, 09:03 AM'
      update={withUpdate ? UPDATE : null}
      onRefresh={handleRefresh}
    />
  );
}

export function StatusUpdatesLive() {
  return <UpdatesDemo connection='live' />;
}

export function StatusUpdatesReconnecting() {
  return <UpdatesDemo connection='reconnecting' />;
}

export function StatusUpdatesOffline() {
  return <UpdatesDemo connection='offline' />;
}
