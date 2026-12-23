'use client';

import { cva } from 'class-variance-authority';
import { Check } from 'lucide-react';
import { ComponentProps, createContext, useContext } from 'react';

import { Body1, Body2, Label1 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 journey timeline: 24px indicators with a 2px border (neutral-300,
 * primary-600 once reached), a 10px dot inside (neutral at 25%, primary when
 * active) or a check when completed, joined by a 4px line. Vertical steps sit
 * 24px apart with a card beside each: 20px padding, 12px radius, 1px neutral-200
 * border; the active card is primary-100 with a primary-300 border. The
 * indicator drops 24px to line up with the card's first row. At 768px and below
 * the card padding and that drop are 16px. Horizontal steps share the width.
 *
 * Departures from 3.4: an ordered list whose steps say their status in text
 * (3.4 shows it by colour and icon only), and the date and description use
 * neutral-600 rather than neutral-500, which misses AA on the active card.
 */

type TJourneyTimelineOrientation = 'vertical' | 'horizontal';
type TJourneyTimelineStatus = 'completed' | 'active' | 'pending';

const ORIENTATION_CONTEXT = createContext<TJourneyTimelineOrientation>('vertical');

const STATUS_LABELS: Record<TJourneyTimelineStatus, string> = {
  completed: 'Completed',
  active: 'Current step',
  pending: 'Not started',
};

/** Outer card that holds the header, the timeline and, when horizontal, the step's card. */
function JourneyTimelineContainer({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot='journey-timeline-container'
      className={cn(
        'bg-neutral-0 flex min-h-20 flex-col gap-7 rounded-[0.75rem] border border-neutral-300 p-5',
        className,
      )}
      {...props}
    />
  );
}

/** Row for the timeline's heading and description, with an optional icon at the end. */
function JourneyTimelineHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot='journey-timeline-header'
      className={cn('flex justify-between gap-4 [&>svg]:size-5 [&>svg]:shrink-0', className)}
      {...props}
    />
  );
}

interface IJourneyTimelineProps extends ComponentProps<'ol'> {
  /** `vertical` puts a card beside each step; `horizontal` shows the indicators in a row. */
  orientation?: TJourneyTimelineOrientation;
}

/**
 * The stages of an application or request, in order (UX4G 3.4 Journey Timeline).
 * Name it with `aria-label` or `aria-labelledby`.
 */
function JourneyTimeline({ className, orientation = 'vertical', ...props }: IJourneyTimelineProps) {
  return (
    <ORIENTATION_CONTEXT.Provider value={orientation}>
      {/* `role` restores list semantics that Safari drops with `list-style: none`. */}
      <ol
        role='list'
        data-slot='journey-timeline'
        data-orientation={orientation}
        className={cn(
          'relative m-0 flex list-none',
          orientation === 'vertical'
            ? 'flex-col gap-0.5 p-0'
            : 'mobile:px-0 flex-row items-center px-5 py-0',
          className,
        )}
        {...props}
      />
    </ORIENTATION_CONTEXT.Provider>
  );
}

const ITEM_VARIANTS = cva(
  "group/step relative m-0 flex p-0 after:absolute after:content-[''] last:after:hidden",
  {
    variants: {
      orientation: {
        vertical:
          'mobile:after:top-10 mobile:after:-bottom-4 gap-4 pb-6 after:top-12 after:-bottom-6 after:left-2.5 after:w-1 last:pb-0',
        horizontal:
          'flex-1 flex-col items-start gap-2 after:top-2.5 after:left-8 after:h-1 after:w-[calc(100%-2.5rem)] last:flex-none',
      },
      status: {
        completed: 'after:bg-primary',
        active: 'after:bg-neutral-300',
        pending: 'after:bg-neutral-300',
      },
    },
  },
);

const INDICATOR_VARIANTS = cva(
  'relative z-2 flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-300 motion-reduce:transition-none',
  {
    variants: {
      orientation: { vertical: 'mobile:mt-4 mt-6', horizontal: 'mt-0' },
      status: {
        completed: 'border-primary bg-primary text-primary-foreground',
        active: 'border-primary bg-neutral-0',
        pending: 'bg-neutral-0 border-neutral-300',
      },
    },
  },
);

interface IJourneyTimelineItemProps extends ComponentProps<'li'> {
  /** Where the step stands. `active` is also marked `aria-current="step"`. */
  status?: TJourneyTimelineStatus;
  /** Name of the step for screen readers. Needed when the step shows no text, as in a horizontal timeline. */
  label?: string;
  /** Spoken form of `status`. Pass a translation for other languages. */
  statusLabel?: string;
}

/** One step: the indicator, the line to the next step, and an optional `JourneyTimelineCard`. */
function JourneyTimelineItem({
  className,
  status = 'pending',
  label,
  statusLabel = STATUS_LABELS[status],
  children,
  ...props
}: IJourneyTimelineItemProps) {
  const orientation = useContext(ORIENTATION_CONTEXT);

  return (
    <li
      data-slot='journey-timeline-item'
      data-status={status}
      aria-current={status === 'active' ? 'step' : undefined}
      className={cn(ITEM_VARIANTS({ orientation, status }), className)}
      {...props}
    >
      <div aria-hidden className={INDICATOR_VARIANTS({ orientation, status })}>
        {status === 'completed' ? (
          <Check className='size-4' />
        ) : (
          <div
            className={cn(
              'size-2.5 rounded-full',
              status === 'active' ? 'bg-primary' : 'bg-neutral/25',
            )}
          />
        )}
      </div>
      <Label1 className='sr-only'>{label ? `${label}: ${statusLabel}` : statusLabel}</Label1>
      {children}
    </li>
  );
}

interface IJourneyTimelineCardProps extends ComponentProps<'div'> {
  /** Content at the end of the first row, usually a `Tag`. */
  action?: ComponentProps<'div'>['children'];
  /** Content at the start of the first row, usually a `JourneyTimelineDate`. */
  header?: ComponentProps<'div'>['children'];
}

/** Details of a step. Turns primary inside the active step. */
function JourneyTimelineCard({
  className,
  header,
  action,
  children,
  ...props
}: IJourneyTimelineCardProps) {
  return (
    <div
      data-slot='journey-timeline-card'
      className={cn(
        'bg-neutral-0 mobile:gap-4 mobile:p-4 flex min-w-0 grow flex-col gap-3 rounded-[0.75rem] border border-neutral-200 p-5 transition-colors duration-300 motion-reduce:transition-none',
        'group-data-[status=active]/step:bg-primary-100 group-data-[status=active]/step:border-primary-300',
        className,
      )}
      {...props}
    >
      {(header || action) && (
        <div className='flex items-start justify-between gap-3'>
          <div className='min-w-0'>{header}</div>
          {action}
        </div>
      )}
      <div className='flex flex-col items-start gap-2'>{children}</div>
    </div>
  );
}

/** Date of a step. 14px semibold. */
function JourneyTimelineDate({ className, ...props }: ComponentProps<'span'>) {
  return (
    <Label1
      className={cn('font-semibold tracking-normal text-neutral-600', className)}
      {...props}
    />
  );
}

/** Name of a step. 16px bold. */
function JourneyTimelineTitle({ className, ...props }: ComponentProps<'p'>) {
  return (
    <Body1
      className={cn('text-neutral text-base/5 font-bold tracking-normal', className)}
      {...props}
    />
  );
}

/** Supporting text of a step. 14px regular. */
function JourneyTimelineDescription({ className, ...props }: ComponentProps<'p'>) {
  return <Body2 className={cn('tracking-normal text-neutral-600', className)} {...props} />;
}

const STATUS_DOT_COLORS = {
  neutral: 'bg-neutral-500',
  success: 'bg-success',
  warning: 'bg-secondary',
  error: 'bg-error',
  info: 'bg-info',
} as const;

interface IJourneyTimelineNoteProps extends ComponentProps<'div'> {
  /** Colour of the dot. It is decorative, so the text must carry the meaning. */
  color?: keyof typeof STATUS_DOT_COLORS;
}

/** Bordered note with a coloured dot, for a deadline or a sub-status. */
function JourneyTimelineNote({
  className,
  color = 'warning',
  children,
  ...props
}: IJourneyTimelineNoteProps) {
  return (
    <div
      data-slot='journey-timeline-note'
      className={cn(
        'bg-neutral-0 text-neutral flex items-center gap-2 rounded-[0.25rem] border border-neutral-200 px-2 py-1 text-xs/4 font-medium',
        className,
      )}
      {...props}
    >
      <div aria-hidden className={cn('size-2 shrink-0 rounded-full', STATUS_DOT_COLORS[color])} />
      {children}
    </div>
  );
}

export type { TJourneyTimelineOrientation, TJourneyTimelineStatus };

export {
  JourneyTimeline,
  JourneyTimelineCard,
  JourneyTimelineContainer,
  JourneyTimelineDate,
  JourneyTimelineDescription,
  JourneyTimelineHeader,
  JourneyTimelineItem,
  JourneyTimelineNote,
  JourneyTimelineTitle,
};
