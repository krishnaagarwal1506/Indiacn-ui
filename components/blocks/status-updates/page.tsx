'use client';

import { useCallback, useState } from 'react';

import { STEPS, SLA, UPDATE } from '@/components/blocks/status-updates/data';
import {
  StatusUpdates,
  type TStatusConnection,
} from '@/components/blocks/status-updates/status-updates';

/** The status of an application, kept up to date. Replace the sample data and handlers with your own. */
export default function Page() {
  const [connection, setConnection] = useState<TStatusConnection>('live');
  const handleRefresh = useCallback(() => setConnection('live'), []);

  return (
    <StatusUpdates
      serviceName='Income Certificate'
      applicationId='INC-2026-MH-04127'
      steps={STEPS}
      sla={SLA}
      connection={connection}
      lastUpdated='11 Apr 2026, 09:03 AM'
      update={UPDATE}
      onRefresh={handleRefresh}
    />
  );
}
