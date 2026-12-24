'use client';

import { useCallback, useState } from 'react';

import {
  type IStatusStep,
  StatusUpdates,
  type TStatusConnection,
} from '@/components/blocks/status-updates';

const STEPS: IStatusStep[] = [
  { title: 'Application Submitted', date: '07 Apr 2026, 10:24 AM', status: 'completed' },
  { title: 'Documents Verified', date: '10 Apr 2026, 02:15 PM', status: 'completed' },
  {
    title: 'Under Review',
    date: '11 Apr 2026 (Est)',
    status: 'active',
    description: 'A Revenue officer is reviewing your application.',
  },
  {
    title: 'Decision',
    date: '22 Apr 2026 (Est)',
    deadline: { label: '2 days remaining', statusLabel: 'Pending', status: 'warning' },
  },
];

const SLA = { value: 50, label: '8 days left', status: 'warning' } as const;

const UPDATE = {
  id: 'under-review',
  title: 'Application Under Review',
  description: 'Your Income Certificate application is now with a Revenue officer.',
};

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

export function StatusUpdatesInApp() {
  return <UpdatesDemo withUpdate connection='live' />;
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
