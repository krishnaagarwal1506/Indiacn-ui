import { cva } from 'class-variance-authority';
import { ArrowDown, ArrowUp, Minus } from 'lucide-react';
import { ComponentProps, ReactNode } from 'react';

import { Badge } from '@/components/ui/badge';
import { Body1, Body2, Body3 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 dashboard overview card (`ux4g-dashboard-overview-card`): 16px 20px
 * padding, 8px radius, a 1px neutral-300 border on the elevated background, and a
 * 4px gap between a 28/36 bold value and a 14/22 label. The attention mark is the
 * 8px danger dot, 8px after the value. The grid (`-overview-grid`) wraps cards
 * of at least 216px, 16px apart; at 768px and below it is two columns, 8px
 * apart, and the icon is hidden to leave room for the text.
 *
 * Beyond 3.4, which has only the value, the label and the dot: an icon, a trend
 * line and a link that covers the card. The trend says its direction in text;
 * the arrow and the colour repeat it.
 */

type TStatTrendDirection = 'up' | 'down' | 'flat';
type TStatTrendTone = 'positive' | 'negative' | 'neutral';

interface IStatTrend {
  /** The change in words, such as "12% more than last week". Do not rely on the arrow. */
  label: string;
  direction: TStatTrendDirection;
  /** Whether the change is good. More breaches go `up` but are `negative`. Default `neutral`. */
  tone?: TStatTrendTone;
}

const TREND_ICONS = { up: ArrowUp, down: ArrowDown, flat: Minus } as const;

const TREND_VARIANTS = cva('m-0 flex items-start gap-1 tracking-normal [&>svg]:size-4', {
  variants: {
    tone: {
      positive: 'text-success-text',
      negative: 'text-error-text',
      neutral: 'text-neutral-700',
    },
  },
  defaultVariants: { tone: 'neutral' },
});

interface IStatCardProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** The figure, already formatted. */
  value: ReactNode;
  /** What the figure counts. */
  label: string;
  /** Decorative icon at the end of the card. Hidden on small screens. */
  icon?: ReactNode;
  /**
   * Red dot after the value. `true` when the label already says why; otherwise pass the reason,
   * which is read out.
   */
  attention?: boolean | string;
  trend?: IStatTrend;
  /** Makes the whole card a link, for example to the filtered list behind the figure. */
  href?: string;
}

/** One figure on a dashboard (UX4G 3.4 dashboard overview card). */
function StatCard({
  className,
  value,
  label,
  icon,
  attention = false,
  trend,
  href,
  ...props
}: IStatCardProps) {
  const TrendIcon = trend && TREND_ICONS[trend.direction];
  const text = (
    <>
      <Body1 className='text-neutral m-0 flex items-center gap-2 text-[1.75rem] leading-9 font-bold tracking-normal'>
        {value}
        {attention && (
          <Badge color='error' label={typeof attention === 'string' ? attention : undefined} />
        )}
      </Body1>
      <Body2 className='m-0 leading-5.5 tracking-normal text-neutral-700'>{label}</Body2>
      {trend && TrendIcon && (
        <Body3 className={TREND_VARIANTS({ tone: trend.tone })}>
          <TrendIcon aria-hidden className='shrink-0' />
          {trend.label}
        </Body3>
      )}
    </>
  );

  return (
    <div
      data-slot='stat-card'
      className={cn(
        'bg-neutral-0 relative flex min-w-0 items-start gap-3 rounded-md border border-neutral-300 px-5 py-4',
        href &&
          'has-[a:focus-visible]:shadow-focus-ring transition-colors hover:border-neutral-400 hover:bg-neutral-50 motion-reduce:transition-none',
        className,
      )}
      {...props}
    >
      {href ? (
        // The pseudo-element makes the whole card the target; the ring is drawn on the card.
        <a
          href={href}
          className='flex min-w-0 flex-1 flex-col gap-1 no-underline after:absolute after:inset-0 focus-visible:outline-hidden'
        >
          {text}
        </a>
      ) : (
        <div className='flex min-w-0 flex-1 flex-col gap-1'>{text}</div>
      )}
      {icon && (
        <div
          aria-hidden
          className='bg-primary-50 text-primary mobile:hidden flex size-10 shrink-0 items-center justify-center rounded-md [&>svg]:size-5'
        >
          {icon}
        </div>
      )}
    </div>
  );
}

/** Lays out `StatCard`s in equal columns, two on small screens. Name it with `aria-label`. */
function StatCardGroup({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      role='group'
      data-slot='stat-card-group'
      className={cn(
        'mobile:grid-cols-2 mobile:gap-2 grid grid-cols-[repeat(auto-fit,minmax(13.5rem,1fr))] gap-4',
        className,
      )}
      {...props}
    />
  );
}

export type { IStatCardProps, IStatTrend };

export { StatCard, StatCardGroup };
