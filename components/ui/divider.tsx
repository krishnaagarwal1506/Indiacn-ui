'use client';

import * as DividerPrimitive from '@radix-ui/react-separator';
import { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

/**
 * Visual divider line, horizontal or vertical (UX4G 3.4 Divider): 1px rule in
 * neutral-200 (`border-color-neutral-subtle`; neutral-700 in dark mode, which
 * the `.dark` token mapping already provides). Like `.ux4g-divider-vertical`,
 * the vertical line stretches to the height of its flex row.
 */
function Divider({
  className,
  orientation = 'horizontal',
  decorative = true,
  ...props
}: ComponentProps<typeof DividerPrimitive.Root>) {
  return (
    <DividerPrimitive.Root
      decorative={decorative}
      orientation={orientation}
      className={cn(
        'shrink-0 bg-neutral-200',
        orientation === 'horizontal' ? 'h-px w-full' : 'w-px self-stretch',
        className,
      )}
      {...props}
    />
  );
}

export { Divider };
