'use client';

import { ChevronLeft, ChevronRight, Megaphone, Pause, Play } from 'lucide-react';
import {
  ComponentProps,
  FocusEvent,
  useCallback,
  useEffect,
  useId,
  useState,
  useSyncExternalStore,
} from 'react';

import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { Button } from '@/components/ui/button';
import { Link } from '@/components/ui/link';
import { Body2, Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

import type { IMinistryUpdate } from '@/components/blocks/ministry-hero/types';

/*
 * First screen of a ministry website, after UX4G's website templates 1 to 3
 * (banner, "Latest" ticker, figures). The templates are older than UX4G 3.4,
 * so the parts are redrawn with 3.4 tokens.
 *
 * The templates scroll the news sideways without a way to stop it. Here one
 * update is shown at a time. It can be paused, it waits while the pointer or
 * focus is on it, and it never moves on its own under reduced motion
 * (WCAG 2.2.2).
 */

const TICKER_MS = 6000;

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

/** Follows the reduced motion setting. */
function subscribeReducedMotion(listener: () => void) {
  const query = window.matchMedia?.(REDUCED_MOTION);
  query?.addEventListener('change', listener);
  return () => query?.removeEventListener('change', listener);
}

/** Whether the citizen asked for less motion. */
const getReducedMotion = () => window.matchMedia?.(REDUCED_MOTION).matches ?? false;

/** The server cannot know, so nothing moves until the page is ready. */
const getServerReducedMotion = () => true;

interface IMinistryTickerProps extends Omit<ComponentProps<'section'>, 'children'> {
  updates: IMinistryUpdate[];
  label?: string;
  /** How long each update stays, in milliseconds. */
  interval?: number;
}

/** Latest updates, one at a time, with pause, previous and next buttons. */
function MinistryTicker({
  className,
  updates,
  label = 'Latest updates',
  interval = TICKER_MS,
  ...props
}: IMinistryTickerProps) {
  const headingId = useId();
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getServerReducedMotion,
  );
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const count = updates.length;
  const current = count > 0 ? index % count : 0;
  const canMove = count > 1 && !reducedMotion;
  const playing = canMove && !paused;
  const running = playing && !hovered && !focused;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setIndex(value => (value + 1) % count), interval);
    return () => clearInterval(timer);
  }, [running, count, interval]);

  const handlePause = useCallback(() => setPaused(value => !value), []);
  const handlePrevious = () => setIndex((current - 1 + count) % count);
  const handleNext = () => setIndex((current + 1) % count);
  const handleEnter = useCallback(() => setHovered(true), []);
  const handleLeave = useCallback(() => setHovered(false), []);
  const handleFocus = useCallback(() => setFocused(true), []);
  const handleBlur = useCallback((event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
  }, []);

  if (count === 0) return null;

  return (
    <section
      aria-labelledby={headingId}
      onPointerEnter={handleEnter}
      onPointerLeave={handleLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      className={cn('bg-neutral-0 border-b border-neutral-200', className)}
      {...props}
    >
      <div className='mobile:px-4 mobile:flex-wrap mx-auto flex max-w-[75rem] items-center gap-x-4 gap-y-2 px-6 py-2'>
        <div className='text-primary flex shrink-0 items-center gap-2'>
          <Megaphone aria-hidden className='size-5' />
          <SectionTitle id={headingId} className='text-primary text-sm leading-5'>
            {label}
          </SectionTitle>
        </div>
        {/* All updates share one grid cell, so the row keeps its height when the text changes. */}
        <ul
          role='list'
          aria-live={running ? 'off' : 'polite'}
          className='mobile:order-last mobile:basis-full grid min-w-0 flex-1 items-center'
        >
          {updates.map(({ id, text, href }, position) => (
            <li
              key={id}
              aria-hidden={position !== current || undefined}
              className={cn(
                'col-start-1 row-start-1 min-w-0 transition-opacity duration-300 motion-reduce:transition-none',
                position !== current && 'invisible opacity-0',
              )}
            >
              {href ? (
                <Link href={href} size='s' color='neutral' className='mobile:min-h-11'>
                  {text}
                </Link>
              ) : (
                <Body2 className='text-neutral-700'>{text}</Body2>
              )}
            </li>
          ))}
        </ul>
        {count > 1 && (
          <div className='mobile:ml-auto flex shrink-0 items-center'>
            <Label2 className='mr-2 text-neutral-700'>
              {current + 1} of {count}
            </Label2>
            <Button
              variant='text'
              color='neutral'
              iconButton
              aria-label='Previous update'
              onClick={handlePrevious}
              className='mobile:size-11'
            >
              <ChevronLeft aria-hidden />
            </Button>
            {canMove && (
              <Button
                variant='text'
                color='neutral'
                iconButton
                aria-label={paused ? 'Play updates' : 'Pause updates'}
                onClick={handlePause}
                className='mobile:size-11'
              >
                {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
              </Button>
            )}
            <Button
              variant='text'
              color='neutral'
              iconButton
              aria-label='Next update'
              onClick={handleNext}
              className='mobile:size-11'
            >
              <ChevronRight aria-hidden />
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}

export { MinistryTicker };
