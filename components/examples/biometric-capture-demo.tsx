'use client';

import { BiometricCapture } from '@/components/ui/biometric-capture';

/** Your handlers go here. The demo does not open a camera or verify anyone. */
const noop = () => undefined;

const CAPTURE_STAGES = ['aligning', 'face-detected', 'liveness-check', 'processing'] as const;

const CHECKS = [
  { id: 'camera', label: 'Camera', status: 'ready' },
  { id: 'lighting', label: 'Lighting', status: 'ready' },
  { id: 'connection', label: 'Connection', status: 'pending' },
] as const;

export function BiometricCaptureDefault() {
  return (
    <BiometricCapture
      stage='consent'
      description='Example text: say what is captured, what it is matched against and what is stored.'
      labels={{ decline: 'Decline and use OTP' }}
      onDecline={noop}
    />
  );
}

export function BiometricCaptureDeviceCheck() {
  return (
    <div className='flex flex-wrap items-start gap-6'>
      <BiometricCapture
        stage='camera-permission'
        description='If it is blocked, allow the camera for this site in your browser settings.'
        aria-label='Camera permission example'
      />
      <BiometricCapture
        stage='device-check'
        checks={[...CHECKS]}
        aria-label='Device check example'
      />
    </div>
  );
}

export function BiometricCaptureStages() {
  return (
    <div className='flex flex-wrap items-start gap-6'>
      {CAPTURE_STAGES.map(stage => (
        <BiometricCapture key={stage} stage={stage} aria-label={`Example: ${stage}`} />
      ))}
    </div>
  );
}

export function BiometricCaptureResults() {
  return (
    <div className='flex flex-wrap items-start gap-6'>
      <BiometricCapture stage='success' aria-label='Success example' onContinue={noop} />
      <BiometricCapture
        stage='failure'
        message='Liveness check failed'
        description='Attempt 1 of 2'
        notice='1 more attempt before lockout'
        aria-label='Failure example'
        onRetry={noop}
        onFallback={noop}
      />
      <BiometricCapture
        stage='failure-final'
        message='Liveness check failed'
        description='Attempt 2 of 2'
        notice='Your account is locked for 30 minutes'
        aria-label='Final failure example'
        labels={{ fallback: 'Verify with OTP instead' }}
        onFallback={noop}
      />
    </div>
  );
}
