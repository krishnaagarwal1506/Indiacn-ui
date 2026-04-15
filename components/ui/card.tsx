/* eslint-disable eslint-frontend-rules/enforce-typography-components */
import { ComponentProps } from 'react';

import { cn } from '@/utils';

/*
 * UX4G card: border-radius 0.5rem, border 1px solid rgba(0,0,0,0.175),
 * card-body padding 1rem, card-header/footer padding 1rem, bg rgba(255,255,255,1),
 * card-header border-bottom 1px solid rgba(0,0,0,0.175)
 * card-footer border-top 1px solid rgba(0,0,0,0.175)
 * card-title margin-bottom 1rem
 * card-img-top border-radius calc(0.5rem - 1px)
 */

function Card({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'rounded-lg border border-black/17.5 bg-white text-neutral dark:border-neutral-700 dark:bg-neutral-900',
        className,
      )}
      {...props}
    />
  );
}

function CardHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'border-b border-black/17.5 bg-white p-4 text-neutral dark:border-neutral-700 dark:bg-neutral-900',
        className,
      )}
      {...props}
    />
  );
}

function CardTitle({ className, ...props }: ComponentProps<'h3'>) {
  return <h3 className={cn('mb-4 text-lg font-semibold leading-none tracking-tight', className)} {...props} />;
}

function CardDescription({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p className={cn('text-sm text-neutral-500 dark:text-neutral-400', className)} {...props} />
  );
}

function CardContent({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('p-4', className)} {...props} />;
}

function CardFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'flex items-center border-t border-black/17.5 bg-white p-4 text-neutral dark:border-neutral-700 dark:bg-neutral-900',
        className,
      )}
      {...props}
    />
  );
}

function CardImage({ className, alt = '', ...props }: ComponentProps<'img'>) {
  return (
    <img
      className={cn('w-full rounded-t-[calc(0.5rem-1px)] object-cover', className)}
      alt={alt}
      {...props}
    />
  );
}

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, CardImage };
