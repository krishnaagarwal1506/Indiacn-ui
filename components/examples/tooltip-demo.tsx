/* eslint-disable eslint-frontend-rules/enforce-typography-components */
import { Info } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export function TooltipDefault() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant='outline'>Hover me</Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>This is a tooltip</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function TooltipPlacements() {
  const placements = [
    'top-left',
    'top-center',
    'top-right',
    'left-center',
    'right-center',
    'bottom-left',
    'bottom-center',
    'bottom-right',
  ] as const;

  return (
    <TooltipProvider>
      <div className='flex flex-wrap gap-4 px-24 py-10'>
        {placements.map(placement => (
          <Tooltip key={placement}>
            <TooltipTrigger asChild>
              <Button variant='outline' size='s'>
                {placement}
              </Button>
            </TooltipTrigger>
            <TooltipContent placement={placement}>
              <p>Tooltip on {placement}</p>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}

export function TooltipSizes() {
  return (
    <TooltipProvider>
      <div className='flex flex-wrap gap-4'>
        {(['s', 'xs'] as const).map(size => (
          <Tooltip key={size}>
            <TooltipTrigger asChild>
              <Button variant='outline' size='s'>
                Size {size}
              </Button>
            </TooltipTrigger>
            <TooltipContent size={size}>
              <p>This is a {size} tooltip</p>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}

export function TooltipWithIcon() {
  return (
    <TooltipProvider>
      <div className='flex flex-wrap gap-4'>
        {(['s', 'xs'] as const).map(size => (
          <Tooltip key={size}>
            <TooltipTrigger asChild>
              <Button variant='outline' size='s'>
                Icon, size {size}
              </Button>
            </TooltipTrigger>
            <TooltipContent size={size}>
              <Info aria-hidden='true' />
              <span>Your draft is saved every 30 seconds</span>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}
