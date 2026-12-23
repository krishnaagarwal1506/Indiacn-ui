import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { VoiceRecorderStates } from '@/components/examples/voice-recorder-demo';
import {
  formatDuration,
  VoiceRecorder,
  type TVoiceRecorderStatus,
} from '@/components/ui/voice-recorder';

/* Radix Slider measures its thumbs, and jsdom has no ResizeObserver. */
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

/** Handler that does nothing. */
const noop = () => {};
const HANDLERS = {
  onRecord: noop,
  onAllowPermission: noop,
  onDismissPermission: noop,
  onOpenSettings: noop,
  onTypeInstead: noop,
  onPause: noop,
  onResume: noop,
  onStop: noop,
  onCancel: noop,
  onDelete: noop,
  onRerecord: noop,
  onSubmitRecording: noop,
  onRetry: noop,
};

const STATES: [TVoiceRecorderStatus, string, string[]][] = [
  ['idle', 'Ready to record', ['Record']],
  ['permission-required', 'Microphone access needed', ['Not now', 'Allow microphone']],
  ['permission-denied', 'Microphone blocked', ['Type instead', 'Open settings']],
  ['recording', 'Recording', ['Cancel', 'Pause', 'Stop']],
  ['paused', 'Paused', ['Cancel', 'Resume']],
  ['processing', 'Transcribing', ['Cancel']],
  ['completed', 'Recording ready', ['Delete', 'Re-record', 'Submit']],
  ['failed', 'Could not transcribe', ['Type instead', 'Try again']],
];

describe('VoiceRecorder', () => {
  it.each(STATES)('shows the title and buttons for %s', (status, title, buttons) => {
    render(<VoiceRecorder status={status} {...HANDLERS} />);

    expect(screen.getByRole('status')).toHaveTextContent(title);
    expect(screen.getAllByRole('button').map(button => button.textContent)).toEqual(buttons);
  });

  it('shows a button only when its handler is passed', () => {
    render(<VoiceRecorder status='permission-denied' onTypeInstead={noop} />);

    expect(screen.getByRole('button', { name: 'Type instead' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Open settings' })).not.toBeInTheDocument();
  });

  it('calls the handler of the pressed button', () => {
    const onStop = vi.fn();
    render(<VoiceRecorder status='recording' {...HANDLERS} onStop={onStop} />);
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }));

    expect(onStop).toHaveBeenCalledOnce();
  });

  it('keeps focus in the card when the pressed button goes away', () => {
    function Harness() {
      const [status, setStatus] = useState<TVoiceRecorderStatus>('idle');
      const handleRecord = () => setStatus('recording');

      return <VoiceRecorder status={status} {...HANDLERS} onRecord={handleRecord} />;
    }
    render(<Harness />);
    const record = screen.getByRole('button', { name: 'Record' });
    record.focus();
    fireEvent.click(record);

    expect(screen.getByRole('group', { name: 'Recording' })).toHaveFocus();
  });

  it('does not take focus when the app changes the state', () => {
    const { rerender } = render(<VoiceRecorder status='processing' />);
    rerender(<VoiceRecorder status='completed' />);

    expect(document.body).toHaveFocus();
  });

  it('keeps the running time out of the live region', () => {
    render(<VoiceRecorder status='recording' elapsed={74} />);

    expect(screen.getByText('1:14')).toBeInTheDocument();
    expect(screen.getByRole('status')).not.toHaveTextContent('1:14');
  });

  it('draws one bar per level and leaves the rest empty', () => {
    const { container } = render(<VoiceRecorder status='recording' levels={[0, 0.5, 1]} />);
    const filled = [...container.querySelectorAll<HTMLElement>('[data-filled]')];

    expect(filled.map(bar => bar.style.height)).toEqual(['6px', '19px', '32px']);
  });

  it('plays and seeks a finished recording', () => {
    const onPlayingChange = vi.fn();
    const onSeek = vi.fn();
    render(
      <VoiceRecorder
        status='completed'
        duration={280}
        position={10}
        onPlayingChange={onPlayingChange}
        onSeek={onSeek}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Play recording' }));
    expect(onPlayingChange).toHaveBeenCalledWith(true);

    const slider = screen.getByRole('slider', { name: 'Playback position' });
    expect(slider).toHaveAttribute('aria-valuetext', '0:10');
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(onSeek).toHaveBeenCalledWith(11);
  });

  it('takes translated labels', () => {
    render(
      <VoiceRecorder status='idle' title='तैयार' labels={{ record: 'रिकॉर्ड' }} onRecord={noop} />,
    );

    expect(screen.getByRole('button', { name: 'रिकॉर्ड' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('तैयार');
  });

  it('formats durations', () => {
    expect([0, 9.9, 60, 280, NaN, -4].map(formatDuration)).toEqual([
      '0:00',
      '0:09',
      '1:00',
      '4:40',
      '0:00',
      '0:00',
    ]);
  });

  it('has no accessibility violations in any state', async () => {
    const { container } = render(<VoiceRecorderStates />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
