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
 * The 12x6 arrow sits outside the box, so the box is 8px from the trigger.
 * On corner placements the arrow is pinned 16px from the aligned edge
 * (8px below the trigger) instead of centred on the trigger.
 */
const TOOLTIP_VARIANTS = cva(
  [
    'z-50 flex w-max max-w-[min(17.5rem,calc(100vw-1.5rem))] items-start gap-1 rounded-[0.25rem] bg-inverse px-2 py-1 font-normal text-inverse-foreground [overflow-wrap:break-word]',
    // Radix centres the arrow on the trigger; UX4G pins it on corner placements.
    'data-[side=top]:data-[align=start]:[&>span:has(>[data-slot=tooltip-arrow])]:left-4!',
    'data-[side=top]:data-[align=end]:[&>span:has(>[data-slot=tooltip-arrow])]:right-4! data-[side=top]:data-[align=end]:[&>span:has(>[data-slot=tooltip-arrow])]:left-auto!',
    'data-[side=bottom]:data-[align=start]:[&>span:has(>[data-slot=tooltip-arrow])]:left-2!',
    'data-[side=bottom]:data-[align=end]:[&>span:has(>[data-slot=tooltip-arrow])]:right-2! data-[side=bottom]:data-[align=end]:[&>span:has(>[data-slot=tooltip-arrow])]:left-auto!',
  ],
  {
    variants: {
      size: {
        xs: 'text-xs leading-4',
        s: 'text-sm leading-5',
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

const TooltipProvider = TooltipPrimitive.Provider;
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
