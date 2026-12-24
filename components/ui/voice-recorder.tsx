'use client';

import {
  CircleDot,
  CirclePause,
  CirclePlay,
  CircleStop,
  Mic,
  Pause,
  Play,
  Settings,
} from 'lucide-react';
import { ComponentProps, ReactNode, useEffect, useRef } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Spinner } from '@/components/ui/spinner';
import { Body2, Label1 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 voice recorder: a neutral-0 card with a 1px neutral-200 border, 8px
 * radius and 16px padding. A status dot and 14px/22px bold title, 14px body text,
 * and 40px buttons at the end. Waveform: 28 bars of 4px in a 36px strip, error-600
 * while recording, neutral-600 when paused, and 6px neutral-300 for the part not
 * yet recorded.
 *
 * Departures from 3.4: the waveform follows real input when you pass `levels`,
 * and otherwise pulses in opacity (3.4 bounces bar heights at random); playback
 * has a play button, which 3.4 leaves out; both animations stop under reduced
 * motion; and the title is a live region, so a change of state is announced.
 */

type TVoiceRecorderStatus =
  | 'idle'
  | 'permission-required'
  | 'permission-denied'
  | 'recording'
  | 'paused'
  | 'processing'
  | 'completed'
  | 'failed';

type TVoiceRecorderAction =
  | 'record'
  | 'dismiss'
  | 'allow'
  | 'type'
  | 'settings'
  | 'cancel'
  | 'pause'
  | 'resume'
  | 'stop'
  | 'delete'
  | 'rerecord'
  | 'submit'
  | 'retry'
  | 'play'
  | 'pausePlayback'
  | 'seek';

const TITLES: Record<TVoiceRecorderStatus, string> = {
  idle: 'Ready to record',
  'permission-required': 'Microphone access needed',
  'permission-denied': 'Microphone blocked',
  recording: 'Recording',
  paused: 'Paused',
  processing: 'Transcribing',
  completed: 'Recording ready',
  failed: 'Could not transcribe',
};

const DESCRIPTIONS: Partial<Record<TVoiceRecorderStatus, string>> = {
  idle: 'Tap record and speak clearly. You can type instead at any time.',
  'permission-required':
    'Your browser will ask for permission. Nothing is recorded until you allow it.',
  'permission-denied':
    'Access was refused. Allow the microphone in your browser settings, or type your answer instead.',
  processing: 'Converting your recording to text. This usually takes a few seconds.',
  failed:
    'The recording was saved but could not be converted to text. Submit the audio, or type your answer instead.',
};

const DOT_COLORS = {
  idle: 'neutral',
  'permission-required': 'info',
  'permission-denied': 'error',
  recording: 'error',
  paused: 'warning',
  processing: 'info',
  completed: 'success',
  failed: 'error',
} as const satisfies Record<TVoiceRecorderStatus, ComponentProps<typeof Badge>['color']>;

const ACTION_LABELS: Record<TVoiceRecorderAction, string> = {
  record: 'Record',
  dismiss: 'Not now',
  allow: 'Allow microphone',
  type: 'Type instead',
  settings: 'Open settings',
  cancel: 'Cancel',
  pause: 'Pause',
  resume: 'Resume',
  stop: 'Stop',
  delete: 'Delete',
  rerecord: 'Re-record',
  submit: 'Submit',
  retry: 'Try again',
  play: 'Play recording',
  pausePlayback: 'Pause playback',
  seek: 'Playback position',
};

const ACTION_ICONS: Partial<Record<TVoiceRecorderAction, ReactNode>> = {
  record: <CircleDot aria-hidden />,
  allow: <Mic aria-hidden />,
  settings: <Settings aria-hidden />,
  pause: <Pause aria-hidden />,
  resume: <Play aria-hidden />,
  stop: <CircleStop aria-hidden />,
};

/** Buttons of each state, in order. The last one is the primary action. */
const STATE_ACTIONS: Record<TVoiceRecorderStatus, TVoiceRecorderAction[]> = {
  idle: ['record'],
  'permission-required': ['dismiss', 'allow'],
  'permission-denied': ['type', 'settings'],
  recording: ['cancel', 'pause', 'stop'],
  paused: ['cancel', 'resume'],
  processing: ['cancel'],
  completed: ['delete', 'rerecord', 'submit'],
  failed: ['type', 'retry'],
};

/** Actions that stay secondary even when they are the only one shown. */
const SECONDARY_ACTIONS: TVoiceRecorderAction[] = ['cancel', 'dismiss', 'type', 'delete'];

const BAR_COUNT = 28;
/** Bars shown as recorded when there are no real `levels`, as in the 3.4 stories. */
const STATIC_BARS = 20;
/** 3.4's repeating bar heights, in px. */
const STATIC_HEIGHTS = [8, 18, 12, 24, 10, 28, 14, 20, 16, 24];
const MIN_BAR = 6;
const MAX_BAR = 32;

/** Seconds as `m:ss`. */
function formatDuration(seconds: number) {
  const whole = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));

  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

interface IWaveformProps {
  paused: boolean;
  levels?: number[];
}

/** Decorative bars. The title and timer say the same thing in text. */
function Waveform({ paused, levels }: IWaveformProps) {
  const recent = levels?.slice(-BAR_COUNT);

  return (
    <div
      aria-hidden
      data-slot='voice-recorder-waveform'
      className='flex h-9 w-full items-center justify-between py-1'
    >
      {Array.from({ length: BAR_COUNT }, (_, index) => {
        const level = recent?.[index];
        const filled = recent ? level !== undefined : index < STATIC_BARS;
        const height = recent
          ? MIN_BAR + Math.min(Math.max(level ?? 0, 0), 1) * (MAX_BAR - MIN_BAR)
          : STATIC_HEIGHTS[index % STATIC_HEIGHTS.length];

        return (
          <div
            key={index}
            data-filled={filled || undefined}
            className={cn(
              'w-1 shrink-0 rounded-full transition-[height] duration-150 motion-reduce:transition-none',
              !filled ? 'bg-neutral-300' : paused ? 'bg-neutral-600' : 'bg-error',
              filled && !paused && !recent && 'animate-pulse motion-reduce:animate-none',
            )}
            style={{
              height: filled ? height : MIN_BAR,
              animationDelay: recent ? undefined : `${(index % 5) * 150}ms`,
            }}
          />
        );
      })}
    </div>
  );
}

interface IVoiceRecorderProps extends Omit<ComponentProps<'div'>, 'title' | 'onPause'> {
  /** The state to show. Your app owns the microphone and moves between states. */
  status: TVoiceRecorderStatus;
  /** Replaces the state's default title. */
  title?: string;
  /** Replaces the state's default text. Pass `null` for none. */
  description?: ReactNode;
  /** Seconds recorded so far, shown while recording and paused. */
  elapsed?: number;
  /** Input levels from 0 to 1, oldest first. The last 28 are drawn. */
  levels?: number[];
  /** Length of the finished recording, in seconds. */
  duration?: number;
  /** Playback position, in seconds. */
  position?: number;
  /** Whether the finished recording is playing. */
  isPlaying?: boolean;
  /** Button texts, for translation. Unset ones keep the English default. */
  labels?: Partial<Record<TVoiceRecorderAction, string>>;
  onRecord?: () => void;
  onAllowPermission?: () => void;
  onDismissPermission?: () => void;
  /** Browsers cannot open their own settings, so point this at your help text. */
  onOpenSettings?: () => void;
  onTypeInstead?: () => void;
  onPause?: () => void;
  onResume?: () => void;
  onStop?: () => void;
  onCancel?: () => void;
  onDelete?: () => void;
  onRerecord?: () => void;
  onSubmitRecording?: () => void;
  onRetry?: () => void;
  onPlayingChange?: (isPlaying: boolean) => void;
  onSeek?: (seconds: number) => void;
}

/**
 * Card for recording a spoken answer (UX4G 3.4 Voice Recorder). It only shows
 * state: run `getUserMedia` and `MediaRecorder` in your app and pass the
 * `status`. A button appears only when you pass its handler.
 */
function VoiceRecorder({
  className,
  status,
  title = TITLES[status],
  description = DESCRIPTIONS[status],
  elapsed = 0,
  levels,
  duration = 0,
  position = 0,
  isPlaying = false,
  labels,
  onRecord,
  onAllowPermission,
  onDismissPermission,
  onOpenSettings,
  onTypeInstead,
  onPause,
  onResume,
  onStop,
  onCancel,
  onDelete,
  onRerecord,
  onSubmitRecording,
  onRetry,
  onPlayingChange,
  onSeek,
  ...props
}: IVoiceRecorderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const pressed = useRef(false);
  const text = { ...ACTION_LABELS, ...labels };
  const hasTimer = status === 'recording' || status === 'paused';

  const handlers: Partial<Record<TVoiceRecorderAction, () => void>> = {
    record: onRecord,
    allow: onAllowPermission,
    dismiss: onDismissPermission,
    settings: onOpenSettings,
    type: onTypeInstead,
    pause: onPause,
    resume: onResume,
    stop: onStop,
    cancel: onCancel,
    delete: onDelete,
    rerecord: onRerecord,
    submit: onSubmitRecording,
    retry: onRetry,
  };
  const actions = STATE_ACTIONS[status].filter(action => handlers[action]);

  // The pressed button often goes away with its state. Keep focus in the card
  // instead of letting it fall back to the top of the page.
  useEffect(() => {
    if (!pressed.current) return;
    pressed.current = false;
    if (document.activeElement === document.body) rootRef.current?.focus();
  }, [status]);

  const run = (action: TVoiceRecorderAction) => () => {
    pressed.current = true;
    handlers[action]?.();
  };
  const handlePlay = () => onPlayingChange?.(!isPlaying);
  const handleSeek = ([seconds]: number[]) => onSeek?.(seconds);

  return (
    <div
      ref={rootRef}
      role='group'
      aria-label={title}
      tabIndex={-1}
      data-slot='voice-recorder'
      data-status={status}
      className={cn(
        'bg-neutral-0 text-neutral focus-visible:shadow-focus-ring flex w-full flex-col gap-3 rounded-[0.5rem] border border-neutral-200 p-4 focus-visible:outline-hidden',
        className,
      )}
      {...props}
    >
      <div className='flex w-full items-center justify-between gap-3'>
        <div role='status' className='inline-flex items-center gap-2'>
          <Badge
            color={DOT_COLORS[status]}
            className={cn(
              status === 'idle' && 'bg-neutral-500',
              status === 'recording' && 'animate-pulse motion-reduce:animate-none',
            )}
          />
          <Label1 className='leading-5.5 font-bold tracking-normal'>{title}</Label1>
        </div>
        {hasTimer && (
          <Label1 className='font-normal tracking-normal text-neutral-700 tabular-nums'>
            {formatDuration(elapsed)}
          </Label1>
        )}
      </div>

      {description && (
        <Body2 className='m-0 leading-5.5 tracking-normal text-neutral-700'>{description}</Body2>
      )}

      {hasTimer && <Waveform paused={status === 'paused'} levels={levels} />}

      {status === 'processing' && (
        <div className='flex w-full items-center justify-center py-4'>
          <Spinner decorative />
        </div>
      )}

      {status === 'completed' && duration > 0 && (
        <div className='flex w-full items-center gap-3'>
          {onPlayingChange && (
            <Button
              iconButton
              size='s'
              variant='text'
              aria-label={isPlaying ? text.pausePlayback : text.play}
              onClick={handlePlay}
            >
              {isPlaying ? <CirclePause aria-hidden /> : <CirclePlay aria-hidden />}
            </Button>
          )}
          <Label1 className='font-normal tracking-normal text-neutral-700 tabular-nums'>
            {formatDuration(position)}
          </Label1>
          <Slider
            aria-label={text.seek}
            className='flex-1'
            min={0}
            max={duration}
            value={[Math.min(position, duration)]}
            onValueChange={handleSeek}
            disabled={!onSeek}
            formatValue={formatDuration}
          />
          <Label1 className='font-normal tracking-normal text-neutral-700 tabular-nums'>
            {formatDuration(duration)}
          </Label1>
        </div>
      )}

      {actions.length > 0 && (
        <div className='flex w-full flex-wrap items-center justify-end gap-2'>
          {actions.map((action, index) => {
            const isPrimary = index === actions.length - 1 && !SECONDARY_ACTIONS.includes(action);

            return (
              <Button
                key={action}
                type='button'
                variant={isPrimary ? 'filled' : 'outline'}
                prefixIcon={ACTION_ICONS[action]}
                onClick={run(action)}
              >
                {text[action]}
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export type { IVoiceRecorderProps, TVoiceRecorderAction, TVoiceRecorderStatus };

export { formatDuration, VoiceRecorder };
