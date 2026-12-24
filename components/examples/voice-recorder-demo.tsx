'use client';

import { useEffect, useState } from 'react';

import { VoiceRecorder, type TVoiceRecorderStatus } from '@/components/ui/voice-recorder';

const STATES: TVoiceRecorderStatus[] = [
  'idle',
  'permission-required',
  'permission-denied',
  'recording',
  'paused',
  'processing',
  'completed',
  'failed',
];

/** Stands in for the handlers your app would pass. */
const noop = () => {};

/** Simulated: a real app drives `status` from `getUserMedia` and `MediaRecorder`. */
export function VoiceRecorderDefault() {
  const [status, setStatus] = useState<TVoiceRecorderStatus>('idle');
  const [elapsed, setElapsed] = useState(0);
  const [position, setPosition] = useState(0);

  useEffect(() => {
    if (status !== 'recording') return;
    const timer = setInterval(() => setElapsed(seconds => seconds + 1), 1000);

    return () => clearInterval(timer);
  }, [status]);

  const goTo = (next: TVoiceRecorderStatus) => () => setStatus(next);
  const handleRecord = () => {
    setElapsed(0);
    setPosition(0);
    setStatus('recording');
  };

  return (
    <VoiceRecorder
      className='max-w-md'
      status={status}
      elapsed={elapsed}
      duration={elapsed}
      position={position}
      onSeek={setPosition}
      onRecord={handleRecord}
      onRerecord={handleRecord}
      onPause={goTo('paused')}
      onResume={goTo('recording')}
      onStop={goTo('completed')}
      onCancel={goTo('idle')}
      onDelete={goTo('idle')}
      onSubmitRecording={goTo('processing')}
    />
  );
}

export function VoiceRecorderStates() {
  return (
    <div className='mobile:grid-cols-1 grid w-full grid-cols-2 items-start gap-6'>
      {STATES.map(status => (
        <VoiceRecorder
          key={status}
          status={status}
          elapsed={14}
          duration={280}
          onRecord={noop}
          onAllowPermission={noop}
          onDismissPermission={noop}
          onOpenSettings={noop}
          onTypeInstead={noop}
          onPause={noop}
          onResume={noop}
          onStop={noop}
          onCancel={noop}
          onDelete={noop}
          onRerecord={noop}
          onSubmitRecording={noop}
          onRetry={noop}
          onPlayingChange={noop}
          onSeek={noop}
        />
      ))}
    </div>
  );
}
