'use client';

import { useCallback, useState } from 'react';

import { PortalShell } from '@/components/blocks/portal-shell/portal-shell';
import { PageTitle, SectionTitle } from '@/components/blocks/portal-shell/titles';
import { SessionTimeout } from '@/components/blocks/session-timeout/session-timeout';
import { Card, CardContent } from '@/components/ui/card';
import { Body2 } from '@/components/ui/typography';

const SESSION_SECONDS = 900;

/** The end of a session, as your server would send it. */
const endsIn = (seconds: number) => Date.now() + seconds * 1000;
/** Ends the session. Call your server here. */
const signOut = () => window.location.assign('#signed-out');

/** A page with the dialog over it. */
function DemoPage({ secondsLeft }: { secondsLeft: number }) {
  const [deadline, setDeadline] = useState(() => endsIn(secondsLeft));
  const handleStay = useCallback(async () => setDeadline(endsIn(SESSION_SECONDS)), []);

  return (
    <PortalShell>
      <div className='flex flex-col gap-6'>
        <PageTitle>Income certificate application</PageTitle>
        <Card>
          <CardContent>
            <SectionTitle>Applicant details</SectionTitle>
            <Body2 className='text-neutral-700'>
              Fill in the details as they appear on your ID proof.
            </Body2>
          </CardContent>
        </Card>
      </div>
      <SessionTimeout
        deadline={deadline}
        warnBefore={600}
        onStay={handleStay}
        onSignOut={signOut}
        signInHref='#sign-in'
        endedDescription='Your form progress has been saved. Sign in again to continue where you left off.'
      />
    </PortalShell>
  );
}

export function SessionTimeoutExpiring() {
  return <DemoPage secondsLeft={287} />;
}

export function SessionTimeoutSoon() {
  return <DemoPage secondsLeft={57} />;
}

export function SessionTimeoutEnded() {
  return <DemoPage secondsLeft={0} />;
}
