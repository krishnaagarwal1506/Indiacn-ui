'use client';
/* eslint-disable eslint-frontend-rules/top-level-const-snake */

import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { cva, type VariantProps } from 'class-variance-authority';
import { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 tooltip: one neutral style, bg-neutral-stronger (inverse) with
 * text-neutral-inverse, padding 4px 8px, radius 4px, weight 400, flex with a
 * 4px gap, max-width min(17.5rem, 100vw - 1.5rem). Size s is 14/20, xs is 12/16.
 * Icons are 16px with a 2px top margin (14px and 3px at size s), never shrink
 * and use icon-neutral-inverse.
 * The 12x6 arrow sits outside the box, so the box is 8px from the trigger.
 * On corner placements the arrow is pinned 16px (top) or 8px (bottom) from
 * the aligned edge instead of centred on the trigger.
 */

/*
 * Corner arrow. Radix positions the arrow wrapper (`left`) so that it points at
 * the trigger's centre, and keeps doing so when the box is shifted away from a
 * viewport edge. We keep that position and only nudge the arrow back towards
 * the aligned corner, by however far the trigger's centre lies beyond the
 * UX4G pin: max(0, anchorWidth / 2 - arrowHalf - pin). On a wide trigger that
 * lands exactly on the pin; on a trigger narrower than the pin the nudge is 0
 * and the arrow stays on the trigger's centre; on a shifted box the shift is
 * already in Radix's `left`, so the arrow still points at the trigger.
 * The nudge uses the `translate` property, which composes with the transform
 * Radix sets inline on the wrapper instead of replacing it.
 * The `> span:has(> [data-slot=tooltip-arrow])` selector targets that wrapper,
 * the PopperArrow <span> (checked against @radix-ui/react-tooltip and
 * @radix-ui/react-popper 1.2.8).
 */
const TOOLTIP_VARIANTS = cva(
  [
    'z-50 flex w-max max-w-[min(17.5rem,calc(100vw-1.5rem))] items-start gap-1 rounded-[0.25rem] bg-inverse px-2 py-1 font-normal text-inverse-foreground [overflow-wrap:break-word]',
    '[&_svg:not([data-slot=tooltip-arrow])]:mt-0.5 [&_svg:not([data-slot=tooltip-arrow])]:size-4 [&_svg:not([data-slot=tooltip-arrow])]:shrink-0 [&_svg:not([data-slot=tooltip-arrow])]:text-inverse-foreground',
    // Pins: 22px = 16px + half the arrow (top), 14px = 8px + half the arrow (bottom).
    'data-[side=top]:data-[align=start]:[--tooltip-arrow-nudge:calc(max(0px,var(--radix-popper-anchor-width,0px)/2_-_22px)*-1)]',
    'data-[side=top]:data-[align=end]:[--tooltip-arrow-nudge:max(0px,var(--radix-popper-anchor-width,0px)/2_-_22px)]',
    'data-[side=bottom]:data-[align=start]:[--tooltip-arrow-nudge:calc(max(0px,var(--radix-popper-anchor-width,0px)/2_-_14px)*-1)]',
    'data-[side=bottom]:data-[align=end]:[--tooltip-arrow-nudge:max(0px,var(--radix-popper-anchor-width,0px)/2_-_14px)]',
    '[&>span:has(>[data-slot=tooltip-arrow])]:[translate:var(--tooltip-arrow-nudge,0px)_0]',
  ],
  {
    variants: {
      size: {
        xs: 'text-xs leading-4',
        s: 'text-sm leading-5 [&_svg:not([data-slot=tooltip-arrow])]:mt-[3px] [&_svg:not([data-slot=tooltip-arrow])]:size-3.5',
      },
    },
    defaultVariants: {
      size: 's',
    },
  },
);

/** The 8 UX4G 3.4 placements, mapped onto Radix side and align. */
const TOOLTIP_PLACEMENTS = {
  'top-left': { side: 'top', align: 'start' },
  'top-center': { side: 'top', align: 'center' },
  'top-right': { side: 'top', align: 'end' },
  'bottom-left': { side: 'bottom', align: 'start' },
  'bottom-center': { side: 'bottom', align: 'center' },
  'bottom-right': { side: 'bottom', align: 'end' },
  'left-center': { side: 'left', align: 'center' },
  'right-center': { side: 'right', align: 'center' },
} as const;

type TTooltipPlacement = keyof typeof TOOLTIP_PLACEMENTS;

/**
 * Shares open/close timing between tooltips. UX4G 3.4 opens a tooltip as soon
 * as the trigger is hovered, so `delayDuration` defaults to 0 here rather than
 * Radix's 700ms.
 */
function TooltipProvider({
  delayDuration = 0,
  ...props
}: ComponentProps<typeof TooltipPrimitive.Provider>) {
  return <TooltipPrimitive.Provider delayDuration={delayDuration} {...props} />;
}

const Tooltip = TooltipPrimitive.Root;
const TooltipTrigger = TooltipPrimitive.Trigger;

interface ITooltipContentProps
  extends Omit<ComponentProps<typeof TooltipPrimitive.Content>, 'side' | 'align'>,
    VariantProps<typeof TOOLTIP_VARIANTS> {
  /** One of the 8 UX4G 3.4 placements. */
  placement?: TTooltipPlacement;
}

/** Tooltip popup content with positioning. */
function TooltipContent({
  className,
  // Arrow tip to trigger; with the 6px arrow the box is 8px out, as in UX4G.
  sideOffset = 2,
  size,
  placement = 'top-center',
  children,
  ...props
}: ITooltipContentProps) {
  const { side, align } = TOOLTIP_PLACEMENTS[placement];

  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        side={side}
        align={align}
        sideOffset={sideOffset}
        className={cn(
          TOOLTIP_VARIANTS({ size }),
          'animate-in fade-in-0 zoom-in-95',
          'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
          'data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
          'motion-reduce:data-[state]:animate-none',
          className,
        )}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow
          data-slot='tooltip-arrow'
          width={12}
          height={6}
          className='fill-inverse'
        />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
}

export {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
  TOOLTIP_VARIANTS,
  TOOLTIP_PLACEMENTS,
};
export type { TTooltipPlacement };
