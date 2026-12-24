import { cva } from 'class-variance-authority';
import { Check, CircleDot, Clock } from 'lucide-react';
import { ComponentProps, ReactNode } from 'react';

import { Tag } from '@/components/ui/tag';
import { Body1, Body2, Title2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 escalation path (`ux4g-escalation-path`): a neutral-0 card, 12px radius, 1px
 * neutral-200 border, 16px padding and 12px between its parts. Each level
 * (`ux4g-escalation-level-card`) is a neutral-100 card with a 12px radius, 16px padding and
 * 4px between its lines: "Level 1 · officer", then the office and a date.
 *
 * Departures from 3.4: the levels are an ordered list; each one shows its state as a tag with
 * an icon and text, where 3.4 draws every level the same; the level that has the case also
 * gets the primary tint and `aria-current`; and the due date has its own line.
 */

type TEscalationStatus = 'completed' | 'current' | 'upcoming';

const STATUS_TAGS = {
  completed: { label: 'Completed', color: 'success', Icon: Check },
  current: { label: 'Current level', color: 'primary', Icon: CircleDot },
  upcoming: { label: 'Upcoming', color: 'neutral', Icon: Clock },
} as const;

/** Card that shows who handles a case, and who gets it next if it is not resolved in time. */
function EscalationPath({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot='escalation-path'
      className={cn(
        'bg-neutral-0 flex w-full flex-col gap-3 rounded-lg border border-neutral-200 p-4',
        className,
      )}
      {...props}
    />
  );
}

/** Heading of the card. A level 3 heading unless `aria-level` says otherwise. */
function EscalationPathTitle({ className, ...props }: ComponentProps<'h3'>) {
  return (
    <Title2
      role='heading'
      aria-level={3}
      className={cn(
        'text-neutral m-0 text-base leading-6 font-semibold tracking-normal',
        className,
      )}
      {...props}
    />
  );
}

/** When a case moves up a level. */
function EscalationPathDescription({ className, ...props }: ComponentProps<'p'>) {
  return <Body2 className={cn('m-0 tracking-normal text-neutral-700', className)} {...props} />;
}

/** The levels, lowest first. Name it with `aria-label` or `aria-labelledby`. */
function EscalationLevels({ className, ...props }: ComponentProps<'ol'>) {
  return (
    // `role` restores list semantics that Safari drops with `list-style: none`.
    <ol
      role='list'
      data-slot='escalation-levels'
      className={cn('m-0 flex list-none flex-col gap-3 p-0', className)}
      {...props}
    />
  );
}

const LEVEL_VARIANTS = cva('m-0 flex flex-col gap-1 rounded-lg border p-4', {
  variants: {
    status: {
      completed: 'border-transparent bg-neutral-100',
      current: 'border-primary-300 bg-primary-50',
      upcoming: 'border-transparent bg-neutral-100',
    },
  },
});

interface IEscalationLevelProps extends Omit<ComponentProps<'li'>, 'children'> {
  /** Position of the level, starting at 1. */
  level: number;
  /** Designation of the officer or authority. */
  officer: string;
  /** Office or department. */
  office?: ReactNode;
  /** When this level has to act by, or acted. */
  due?: ReactNode;
  /** Words before `due`. */
  dueLabel?: string;
  /** Where the case stands. `current` is also marked `aria-current="step"`. */
  status?: TEscalationStatus;
  /** Text of the state tag. Pass a translation for other languages. */
  statusLabel?: string;
  /** Word before the number. */
  levelLabel?: string;
  /** Anything else about the level, such as when it takes over. */
  children?: ReactNode;
}

/** One level: the officer, the office, the due time and whether the case is there. */
function EscalationLevel({
  className,
  level,
  officer,
  office,
  due,
  dueLabel = 'Due',
  status = 'upcoming',
  statusLabel,
  levelLabel = 'Level',
  children,
  ...props
}: IEscalationLevelProps) {
  const { label, color, Icon } = STATUS_TAGS[status];

  return (
    <li
      data-slot='escalation-level'
      data-status={status}
      aria-current={status === 'current' ? 'step' : undefined}
      className={cn(LEVEL_VARIANTS({ status }), className)}
      {...props}
    >
      <div className='mb-1 flex flex-wrap items-start justify-between gap-x-3 gap-y-2'>
        <Body1 className='text-neutral m-0 min-w-0 text-base leading-6 font-semibold tracking-normal'>
          {`${levelLabel} ${level} · ${officer}`}
        </Body1>
        <Tag color={color} size='s'>
          <Icon aria-hidden />
          {statusLabel ?? label}
        </Tag>
      </div>
      {office && <Body2 className='m-0 tracking-normal text-neutral-700'>{office}</Body2>}
      {due && (
        <Body2 className='text-neutral m-0 font-medium tracking-normal'>
          {`${dueLabel}: `}
          {due}
        </Body2>
      )}
      {children && <Body2 className='m-0 tracking-normal text-neutral-700'>{children}</Body2>}
    </li>
  );
}

export type { IEscalationLevelProps, TEscalationStatus };

export {
  EscalationLevel,
  EscalationLevels,
  EscalationPath,
  EscalationPathDescription,
  EscalationPathTitle,
};
