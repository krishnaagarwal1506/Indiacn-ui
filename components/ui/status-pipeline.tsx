'use client';

import { cva } from 'class-variance-authority';
import { Check } from 'lucide-react';
import {
  ComponentProps,
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from 'react';

import { Body2, Label1 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 status pipeline: 40px round heads (m) or 20px (s, 24px when
 * vertical) with a 2px border, joined by a 4px line that turns success-600
 * after a completed step. Completed: success fill and a white check (20px, 12px
 * at s). Active: primary fill and a 16px (10px) dot. Pending: neutral-200 border
 * and the step number. Horizontal steps are 12px apart and scroll sideways when
 * they do not fit; labels go after the head, centred under it or at its start.
 * Vertical steps are at least 70px tall with a 16px gap to the text.
 *
 * Departures from 3.4: an ordered list whose steps say their status in text;
 * pending numbers and labels are neutral-600, as 3.4's neutral-300 and 25%
 * black are unreadable (1.4 and 1.8:1); the line is centred on the head
 * (3.4 sits 2px high); and stacked steps are equal width, so lines always meet.
 */

type TStatusPipelineOrientation = 'horizontal' | 'vertical';
type TStatusPipelineSize = 'm' | 's';
type TStatusPipelineLabelPosition = 'after' | 'center' | 'start';
type TStatusPipelineStatus = 'completed' | 'active' | 'pending' | 'error';
type TStatusPipelineLayout = 'vertical' | TStatusPipelineLabelPosition;

interface IPipelineContext {
  layout: TStatusPipelineLayout;
  size: TStatusPipelineSize;
}

const PIPELINE_CONTEXT = createContext<IPipelineContext>({ layout: 'after', size: 'm' });

const STATUS_LABELS: Record<TStatusPipelineStatus, string> = {
  completed: 'Completed',
  active: 'In progress',
  pending: 'Not started',
  error: 'Needs attention',
};

/** Lets the keyboard scroll the strip, but only while it overflows, so it is not a stray tab stop. */
function useScrollableTabStop() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof ResizeObserver === 'undefined') return;

    const update = () => {
      if (node.scrollWidth > node.clientWidth) node.tabIndex = 0;
      else node.removeAttribute('tabindex');
    };
    const observer = new ResizeObserver(update);
    observer.observe(node);
    if (node.firstElementChild) observer.observe(node.firstElementChild);

    return () => observer.disconnect();
  }, []);

  return ref;
}

const LIST_VARIANTS = cva(
  'relative m-0 list-none p-0 text-neutral-700 [counter-reset:pipeline-step]',
  {
    variants: {
      layout: {
        vertical: 'flex flex-col',
        after: 'flex w-max min-w-full justify-between gap-3',
        center: 'mobile:gap-0 grid w-max min-w-full auto-cols-fr grid-flow-col gap-3',
        start: 'grid w-max min-w-full auto-cols-fr grid-flow-col gap-3',
      },
    },
  },
);

interface IStatusPipelineProps extends ComponentProps<'ol'> {
  orientation?: TStatusPipelineOrientation;
  /** Head size: `m` 40px, `s` 20px (24px when vertical). */
  size?: TStatusPipelineSize;
  /** Where a horizontal step's text goes: after the head, centred below it, or below it at the start. */
  labelPosition?: TStatusPipelineLabelPosition;
}

/**
 * Shows how far a multi-step process has got (UX4G 3.4 Status Pipeline).
 * Steps number themselves. Name the pipeline with `aria-label`.
 */
function StatusPipeline({
  className,
  orientation = 'horizontal',
  size = 'm',
  labelPosition = 'after',
  ...props
}: IStatusPipelineProps) {
  const scrollRef = useScrollableTabStop();
  const layout: TStatusPipelineLayout = orientation === 'vertical' ? 'vertical' : labelPosition;

  const context = useMemo(() => ({ layout, size }), [layout, size]);

  const list = (
    // `role` restores list semantics that Safari drops with `list-style: none`.
    <ol
      role='list'
      data-slot='status-pipeline'
      data-orientation={orientation}
      className={cn(LIST_VARIANTS({ layout }), className)}
      {...props}
    />
  );

  return (
    <PIPELINE_CONTEXT.Provider value={context}>
      {orientation === 'vertical' ? (
        list
      ) : (
        <div
          ref={scrollRef}
          className='focus-visible:shadow-focus-ring w-full overflow-x-auto overflow-y-hidden pt-3 pb-5 focus-visible:outline-hidden'
        >
          {list}
        </div>
      )}
    </PIPELINE_CONTEXT.Provider>
  );
}

const STEP_VARIANTS = cva('relative m-0 p-0 [counter-increment:pipeline-step]', {
  variants: {
    layout: {
      vertical: 'grid min-h-[4.375rem] items-start gap-x-4',
      after:
        "flex min-w-max flex-auto items-center gap-2 after:h-1 after:min-w-6 after:flex-[1_1_2rem] after:content-[''] last:flex-none last:after:hidden",
      center: 'flex flex-col items-center gap-2 text-center',
      start: 'flex flex-col items-start gap-2 text-start',
    },
    size: { m: '', s: '' },
    done: { true: 'after:bg-success', false: 'after:bg-neutral-200' },
  },
  compoundVariants: [
    {
      layout: ['vertical', 'center', 'start'],
      className: "after:absolute after:content-[''] last:after:hidden",
    },
    {
      layout: 'vertical',
      size: 'm',
      className:
        'grid-cols-[2.5rem_1fr] after:top-10 after:left-4.5 after:h-[calc(100%-2.5rem)] after:w-1',
    },
    {
      layout: 'vertical',
      size: 's',
      className:
        'grid-cols-[1.5rem_1fr] after:top-6 after:left-2.5 after:h-[calc(100%-1.5rem)] after:w-1',
    },
    {
      layout: 'center',
      size: 'm',
      className:
        'after:top-4.5 after:left-[calc(50%+1.5rem)] after:h-1 after:w-[calc(100%-2.25rem)] mobile:after:w-[calc(100%-3rem)]',
    },
    {
      layout: 'center',
      size: 's',
      className:
        'after:top-2 after:left-[calc(50%+1.125rem)] after:h-1 after:w-[calc(100%-1.5rem)] mobile:after:w-[calc(100%-2.25rem)]',
    },
    {
      layout: 'start',
      size: 'm',
      className: 'after:top-4.5 after:left-12 after:h-1 after:w-[calc(100%-2.75rem)]',
    },
    {
      layout: 'start',
      size: 's',
      className: 'after:top-2 after:left-7 after:h-1 after:w-[calc(100%-1.5rem)]',
    },
  ],
});

const HEAD_VARIANTS = cva(
  'z-2 flex shrink-0 items-center justify-center rounded-full border-2 font-medium',
  {
    variants: {
      status: {
        completed: 'border-success bg-success text-success-foreground',
        active: 'border-primary bg-primary',
        pending:
          'bg-neutral-0 border-neutral-200 text-neutral-600 before:content-[counter(pipeline-step)]',
        error: 'bg-neutral-0 border-error text-error-text before:content-[counter(pipeline-step)]',
      },
      size: {
        m: 'size-10 text-sm [&>svg]:size-5',
        s: 'size-5 text-[0.6875rem] leading-none [&>svg]:size-3',
      },
      vertical: { true: '', false: '' },
    },
    compoundVariants: [{ size: 's', vertical: true, className: 'size-6' }],
  },
);

interface IStatusPipelineStepProps extends Omit<ComponentProps<'li'>, 'children'> {
  /** Name of the step. */
  label: string;
  /** Where the step stands. `active` is also marked `aria-current="step"`. */
  status?: TStatusPipelineStatus;
  /** Second line, such as a date or an estimate. */
  description?: ReactNode;
  /** Show only the head. The label is still read out. */
  hideLabel?: boolean;
  /** Spoken form of `status`. Pass a translation for other languages. */
  statusLabel?: string;
}

/** One stage of a `StatusPipeline`. */
function StatusPipelineStep({
  className,
  label,
  status = 'pending',
  description,
  hideLabel = false,
  statusLabel = STATUS_LABELS[status],
  ...props
}: IStatusPipelineStepProps) {
  const { layout, size } = useContext(PIPELINE_CONTEXT);
  const isError = status === 'error';
  const muted = status === 'pending' && 'text-neutral-600';

  return (
    <li
      data-slot='status-pipeline-step'
      data-status={status}
      aria-current={status === 'active' ? 'step' : undefined}
      className={cn(STEP_VARIANTS({ layout, size, done: status === 'completed' }), className)}
      {...props}
    >
      <div aria-hidden className={HEAD_VARIANTS({ status, size, vertical: layout === 'vertical' })}>
        {status === 'completed' && <Check />}
        {status === 'active' && (
          <div
            className={cn(
              'bg-primary-foreground rounded-full',
              size === 'm' ? 'size-4' : 'size-2.5',
            )}
          />
        )}
      </div>
      <div
        className={cn(
          'flex flex-col gap-1',
          hideLabel ? 'sr-only' : 'whitespace-nowrap',
          layout === 'vertical' && 'pb-4 whitespace-normal',
        )}
      >
        <Label1
          className={cn('font-semibold tracking-normal', muted, isError && 'text-error-text')}
        >
          {label}
          <Label1 className='sr-only'>{`: ${statusLabel}`}</Label1>
        </Label1>
        {description && (
          <Body2 className={cn('tracking-normal', muted, isError && 'text-error-text')}>
            {description}
          </Body2>
        )}
      </div>
    </li>
  );
}

export type {
  TStatusPipelineLabelPosition,
  TStatusPipelineOrientation,
  TStatusPipelineSize,
  TStatusPipelineStatus,
};

export { StatusPipeline, StatusPipelineStep };
