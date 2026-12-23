import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  BiometricCapture,
  type IBiometricCheck,
  type TBiometricCaptureStage,
} from '@/components/ui/biometric-capture';

/** Stands in for a handler, so its button is shown. */
const noop = () => undefined;

const STAGES: TBiometricCaptureStage[] = [
  'consent',
  'camera-permission',
  'device-check',
  'aligning',
  'face-detected',
  'liveness-check',
  'processing',
  'success',
  'failure',
  'failure-final',
];

const READY: IBiometricCheck[] = [
  { id: 'camera', label: 'Camera', status: 'ready' },
  { id: 'light', label: 'Lighting', status: 'ready' },
];

describe('BiometricCapture', () => {
  it('reports consent and refusal to the app without changing stage itself', async () => {
    const user = userEvent.setup();
    const onAllow = vi.fn();
    const onDecline = vi.fn();
    render(<BiometricCapture stage='consent' onAllow={onAllow} onDecline={onDecline} />);

    await user.tab();
    await user.keyboard('{Enter}');
    await user.tab();
    await user.keyboard(' ');

    expect(onAllow).toHaveBeenCalledOnce();
    expect(onDecline).toHaveBeenCalledOnce();
    expect(screen.getByRole('region')).toHaveAttribute('data-stage', 'consent');
  });

  it('makes no storage or lockout claim of its own', () => {
    const { container, rerender } = render(<BiometricCapture stage='consent' />);
    expect(container).not.toHaveTextContent(/stored|Aadhaar|UIDAI/i);

    rerender(<BiometricCapture stage='failure-final' />);
    expect(container).not.toHaveTextContent(/lock|attempt/i);
  });

  it('allows capture only when every device check is ready', async () => {
    const user = userEvent.setup();
    const onStart = vi.fn();
    const pending: IBiometricCheck[] = [READY[0], { ...READY[1], status: 'pending' }];
    const { rerender } = render(
      <BiometricCapture stage='device-check' checks={pending} onStart={onStart} />,
    );
    const start = screen.getByRole('button', { name: 'Start face verification' });
    expect(start).toBeDisabled();

    rerender(<BiometricCapture stage='device-check' checks={READY} onStart={onStart} />);
    await user.click(start);
    expect(onStart).toHaveBeenCalledOnce();

    rerender(<BiometricCapture stage='device-check' onStart={onStart} />);
    expect(start).toBeDisabled();
  });

  it('shows the app video in the oval', () => {
    render(<BiometricCapture stage='aligning' video={<video data-testid='video' muted />} />);

    expect(screen.getByTestId('video').parentElement).toHaveAttribute(
      'data-slot',
      'biometric-oval',
    );
  });

  it('announces each stage in the same live region and is busy while processing', () => {
    const { rerender } = render(<BiometricCapture stage='aligning' />);
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Position your face in the oval');

    rerender(<BiometricCapture stage='processing' message='Verifying with UIDAI' />);
    expect(screen.getByRole('status')).toBe(status);
    expect(status).toHaveTextContent('Verifying with UIDAI');
    expect(screen.getByRole('region')).toHaveAttribute('aria-busy', 'true');
  });

  it('keeps focus in the component when the focused button goes away', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<BiometricCapture stage='failure' onRetry={noop} />);
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    rerender(<BiometricCapture stage='aligning' />);
    expect(screen.getByRole('region', { name: 'Face verification' })).toHaveFocus();
  });

  it('does not take focus when it never had it', () => {
    const { rerender } = render(<BiometricCapture stage='failure' onRetry={noop} />);
    rerender(<BiometricCapture stage='aligning' />);

    expect(document.body).toHaveFocus();
  });

  it('offers only the recovery actions the app handles', () => {
    render(
      <BiometricCapture
        stage='failure-final'
        notice='Locked for 30 minutes'
        onFallback={noop}
        labels={{ fallback: 'Verify with OTP' }}
      />,
    );

    expect(screen.getByRole('button', { name: 'Verify with OTP' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();
    expect(screen.getByText('Locked for 30 minutes')).toBeInTheDocument();
  });

  it.each(STAGES)('has no accessibility violations at %s', async stage => {
    const { container } = render(
      <BiometricCapture
        stage={stage}
        description='Details'
        notice='Notice'
        checks={READY}
        onDecline={noop}
        onContinue={noop}
        onRetry={noop}
        onFallback={noop}
      />,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
