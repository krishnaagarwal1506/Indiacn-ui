import { cva } from 'class-variance-authority';
import { Clock } from 'lucide-react';
import { ComponentProps, CSSProperties, ReactNode, useId } from 'react';

import { Badge } from '@/components/ui/badge';
import { Body2, Body3, Label1, Label2, Label3 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 SLA progress: how much of a service's time limit has gone.
 * - Circle: 80px ring, 8px stroke, a gradient from the colour's 200 step to its
 *   base that starts at nine o'clock, on neutral-200. 16px bold value over a 10px
 *   caption, then a 16px bold label, 14px description and an optional tag.
 * - Linear: 40px round icon on the -50 tint, 14px title, 12px hint, an 8px track
 *   (square or fully round) and the percentage at the bottom right.
 * - Badge: 10px dot, 12px label, a 1px by 12px divider and an 11px status, in a
 *   neutral-200 border with a 4px or full radius.
 *
 * Departures: `disabled` text is neutral-500, not 25% neutral, because it still
 * carries information (WCAG 1.4.3). 3.4 gives `info` a primary icon background and
 * a flat fill; here it follows the other statuses.
 */
type TSlaStatus = 'default' | 'warning' | 'error' | 'success' | 'info' | 'disabled';

/** Gradient stops. The ramps mirror in dark, which gives UX4G's dark steps. */
const FILL_CLASSES: Record<TSlaStatus, string> = {
  default: '[--sla-start:var(--color-primary-200)] [--sla-end:var(--color-primary)]',
  warning: '[--sla-start:var(--color-warning-200)] [--sla-end:var(--color-warning)]',
  error: '[--sla-start:var(--color-error-200)] [--sla-end:var(--color-error)]',
  success: '[--sla-start:var(--color-success-200)] [--sla-end:var(--color-success)]',
  info: '[--sla-start:var(--color-info-200)] [--sla-end:var(--color-info)]',
  disabled: '[--sla-start:var(--color-neutral-200)] [--sla-end:var(--color-neutral-400)]',
};

const ICON_CLASSES: Record<TSlaStatus, string> = {
  default: 'bg-primary-50 text-primary',
  warning: 'bg-warning-50 text-warning-icon',
  error: 'bg-error-50 text-error-icon',
  success: 'bg-success-50 text-success-icon',
  info: 'bg-info-50 text-info-icon',
  disabled: 'bg-neutral-subtle text-neutral-500',
};

const TERTIARY_TEXT = 'text-neutral-500 dark:text-neutral-600';

const STATUS_TEXT_CLASSES: Record<TSlaStatus, string> = {
  default: 'text-primary',
  warning: 'text-warning-text',
  error: 'text-error-text',
  success: 'text-success-text',
  info: 'text-info-text',
  disabled: TERTIARY_TEXT,
};

const DOT_COLORS = {
  default: 'primary',
  warning: 'warning',
  error: 'error',
  success: 'success',
  info: 'info',
  disabled: 'neutral',
} as const;

/** Whole percentage between 0 and 100. */
const clampPercent = (value: number) => Math.round(Math.min(100, Math.max(0, value)));

interface ISlaCircleProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Share of the time limit used, 0 to 100. */
  value: number;
  /** Large text in the ring, such as the number of days left. */
  metric: ReactNode;
  /** Name of the service or step. */
  label: string;
  /** Small text under the metric. */
  metricLabel?: string;
  description?: ReactNode;
  /** Below the description, such as a small `Tag`. */
  tag?: ReactNode;
  status?: TSlaStatus;
}

/** Ring showing the time used, with the time left in the middle. */
function SlaCircle({
  className,
  value,
  metric,
  label,
  metricLabel = 'days left',
  description,
  tag,
  status = 'default',
  ...props
}: ISlaCircleProps) {
  const labelId = useId();
  const percent = clampPercent(value);

  return (
    <div
      data-slot='sla-circle'
      data-status={status}
      className={cn(
        'flex flex-col items-center gap-3 text-center',
        FILL_CLASSES[status],
        className,
      )}
      {...props}
    >
      <div className='relative grid size-20 place-items-center'>
        <div
          role='progressbar'
          aria-labelledby={labelId}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className='absolute inset-0 rounded-full bg-[conic-gradient(from_-90deg,var(--sla-start)_0,var(--sla-end)_var(--sla-value),var(--color-neutral-subtle)_var(--sla-value)_100%)] [mask:radial-gradient(farthest-side,transparent_calc(100%-8px),var(--color-neutral)_calc(100%-8px))]'
          style={{ '--sla-value': `${percent}%` } as CSSProperties}
        />
        <div className='relative flex max-w-13 flex-col items-center gap-0.5'>
          <Label1 className='text-neutral text-base leading-5 font-bold tracking-normal'>
            {metric}
          </Label1>
          <Label3
            className={cn('text-[0.625rem] leading-3 font-normal tracking-normal', TERTIARY_TEXT)}
          >
            {metricLabel}
          </Label3>
        </div>
      </div>
      <div className='flex flex-col items-center gap-2'>
        <Label1 id={labelId} className='text-neutral text-base leading-5 font-bold tracking-normal'>
          {label}
        </Label1>
        {description && (
          <Body2
            className={cn(
              'tracking-normal',
              status === 'error' ? 'text-error-text' : TERTIARY_TEXT,
            )}
          >
            {description}
          </Body2>
        )}
        {tag}
      </div>
    </div>
  );
}

interface ISlaLinearProps extends Omit<ComponentProps<'div'>, 'children' | 'title'> {
  /** Share of the time limit used, 0 to 100. */
  value: number;
  /** Name of the service or step. Names the bar. */
  title: string;
  /** On the right of the title, such as "2 days left". */
  hint?: ReactNode;
  /** Beside the title, such as a small `Link`. */
  action?: ReactNode;
  /** 20px icon in the circle. Pass `null` for no circle. */
  icon?: ReactNode;
  shape?: 'sharp' | 'rounded';
  status?: TSlaStatus;
}

/** Bar showing the time used, with a title, a hint and the percentage. */
function SlaLinear({
  className,
  value,
  title,
  hint,
  action,
  icon = <Clock />,
  shape = 'sharp',
  status = 'default',
  ...props
}: ISlaLinearProps) {
  const titleId = useId();
  const percent = clampPercent(value);
  const radius = shape === 'rounded' ? 'rounded-full' : 'rounded-none';

  return (
    <div
      data-slot='sla-linear'
      data-status={status}
      className={cn(
        'flex w-full items-center gap-2 max-md:items-start',
        FILL_CLASSES[status],
        className,
      )}
      {...props}
    >
      {icon !== null && (
        <div
          aria-hidden
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-full [&>svg]:size-5',
            ICON_CLASSES[status],
          )}
        >
          {icon}
        </div>
      )}
      <div className='flex min-w-0 flex-1 flex-col gap-1'>
        <div className='flex items-center justify-between gap-2'>
          <div className='flex min-w-0 items-center gap-2'>
            <Label1 id={titleId} className='tracking-normal text-neutral-700'>
              {title}
            </Label1>
            {action}
          </div>
          {hint && (
            <Body3 className={cn('shrink-0 tracking-normal whitespace-nowrap', TERTIARY_TEXT)}>
              {hint}
            </Body3>
          )}
        </div>
        <div
          role='progressbar'
          aria-labelledby={titleId}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className={cn('bg-neutral-subtle h-2 w-full overflow-hidden', radius)}
        >
          <div
            className={cn(
              'h-full bg-linear-to-r from-(--sla-start) to-(--sla-end) transition-[width] duration-300 motion-reduce:transition-none',
              radius,
            )}
            style={{ width: `${percent}%` }}
          />
        </div>
        {/* The bar already reports this number to assistive technology. */}
        <Label2 aria-hidden className='self-end tracking-normal text-neutral-700'>
          {percent}%
        </Label2>
      </div>
    </div>
  );
}

const SLA_BADGE_VARIANTS = cva(
  'bg-neutral-0 inline-flex min-h-5 w-max items-center gap-2 border border-neutral-200 px-2 py-1',
  {
    variants: {
      shape: {
        rect: 'rounded-xs',
        pill: 'rounded-full',
      },
    },
    defaultVariants: { shape: 'rect' },
  },
);

interface ISlaBadgeProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** What is being timed. */
  label: ReactNode;
  /** The state in words, such as "Due today". Colour alone does not carry it. */
  statusLabel: ReactNode;
  shape?: 'rect' | 'pill';
  status?: TSlaStatus;
}

/** Compact SLA status for lists and tables. */
function SlaBadge({
  className,
  label,
  statusLabel,
  shape = 'rect',
  status = 'default',
  ...props
}: ISlaBadgeProps) {
  return (
    <Label2
      data-slot='sla-badge'
      data-status={status}
      className={cn(SLA_BADGE_VARIANTS({ shape }), 'tracking-normal', className)}
      {...props}
    >
      <Badge type='dot' size='s' color={DOT_COLORS[status]} />
      <Label2
        className={cn(
          'tracking-normal whitespace-nowrap',
          status === 'disabled' ? TERTIARY_TEXT : 'text-neutral',
        )}
      >
        {label}
      </Label2>
      {/* Read as a pause between the two texts. */}
      <Label2 aria-hidden className='bg-neutral-subtle h-3 w-px' />
      <Label3
        className={cn('leading-3.5 tracking-normal whitespace-nowrap', STATUS_TEXT_CLASSES[status])}
      >
        {statusLabel}
      </Label3>
    </Label2>
  );
}

export type { ISlaBadgeProps, ISlaCircleProps, ISlaLinearProps, TSlaStatus };

export { SlaBadge, SlaCircle, SlaLinear };
