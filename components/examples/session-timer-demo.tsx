'use client';

import { useCallback, useState } from 'react';

import { Button } from '@/components/ui/button';
import { SessionCountdown, SessionTimer } from '@/components/ui/session-timer';
import { Body2 } from '@/components/ui/typography';

/** A real deadline comes from your server. */
const inSeconds = (seconds: number) => Date.now() + seconds * 1000;

export function SessionTimerDefault() {
  const [deadline, setDeadline] = useState(() => inSeconds(287));
  const handleRestart = useCallback(() => setDeadline(inSeconds(287)), []);

  return (
    <div className='flex w-full max-w-sm flex-col items-center gap-6'>
      <SessionTimer deadline={deadline} duration={600} />
      <Button variant='outline' onClick={handleRestart}>
        Restart
      </Button>
    </div>
  );
}

export function SessionTimerWarning() {
  const [deadline] = useState(() => inSeconds(57));

  return (
    <div className='w-full max-w-sm'>
      <SessionTimer deadline={deadline} duration={300} />
    </div>
  );
}

export function SessionTimerExpire() {
  const [deadline, setDeadline] = useState(() => inSeconds(10));
  const [expired, setExpired] = useState(false);
  const handleExpire = useCallback(() => setExpired(true), []);
  const handleRestart = useCallback(() => {
    setExpired(false);
    setDeadline(inSeconds(10));
  }, []);

  return (
    <div className='flex w-full max-w-sm flex-col items-center gap-4 text-center'>
      <SessionTimer deadline={deadline} duration={10} onExpire={handleExpire} />
      <Body2>{expired ? 'onExpire was called once.' : 'Waiting for the deadline.'}</Body2>
      <Button variant='outline' onClick={handleRestart}>
        Restart
      </Button>
    </div>
  );
}

export function SessionTimerInline() {
  const [deadline] = useState(() => inSeconds(1723));

  return (
    <div className='text-neutral text-sm'>
      Locked for <SessionCountdown deadline={deadline} className='font-semibold' />
    </div>
  );
}
