'use client';

import { ChevronLeft, ChevronRight, Megaphone, Pause, Play } from 'lucide-react';
import {
  ComponentProps,
  FocusEvent,
  ReactNode,
  useCallback,
  useEffect,
  useId,
  useState,
  useSyncExternalStore,
} from 'react';

import { PageTitle, SectionTitle } from '@/components/blocks/portal-shell';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Link } from '@/components/ui/link';
import { Tag } from '@/components/ui/tag';
import { Body1, Body2, Label1, Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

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

interface IMinistryUpdate {
  id: string;
  text: string;
  href?: string;
}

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

interface IMinistryNotice {
  id: string;
  title: string;
  href: string;
  /** Date to show. */
  date: string;
  /** Adds a New tag. */
  isNew?: boolean;
}

interface IMinistryFigure {
  value: string;
  label: string;
}

interface IMinistryHeroProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** The page `h1`. */
  title: ReactNode;
  description?: ReactNode;
  /** Buttons under the text. They sit on the brand colour, so use the outline variant. */
  actions?: ReactNode;
  notices?: IMinistryNotice[];
  noticesTitle?: string;
  /** Page with every notice. */
  noticesHref?: string;
  updates?: IMinistryUpdate[];
  figures?: IMinistryFigure[];
  figuresTitle?: string;
  /** Source and date of the figures. */
  figuresNote?: ReactNode;
}

const NO_NOTICES: IMinistryNotice[] = [];
const NO_UPDATES: IMinistryUpdate[] = [];
const NO_FIGURES: IMinistryFigure[] = [];

/** Banner with important information, the latest updates and key figures. */
function MinistryHero({
  className,
  title,
  description,
  actions,
  notices = NO_NOTICES,
  noticesTitle = 'Important information',
  noticesHref,
  updates = NO_UPDATES,
  figures = NO_FIGURES,
  figuresTitle = 'Key figures',
  figuresNote,
  ...props
}: IMinistryHeroProps) {
  const id = useId();

  return (
    <div className={cn('w-full', className)} {...props}>
      <div className='bg-primary text-primary-foreground'>
        <div className='mobile:px-4 mobile:py-8 mx-auto grid max-w-[75rem] items-center gap-8 px-6 py-14 lg:grid-cols-[minmax(0,1fr)_24rem]'>
          <div className='flex min-w-0 flex-col gap-4'>
            <PageTitle className='text-primary-foreground mobile:text-3xl mobile:leading-10 text-[2.5rem] leading-12 text-balance'>
              {title}
            </PageTitle>
            {description && <Body1 className='max-w-prose'>{description}</Body1>}
            {actions && <div className='mobile:flex-col flex flex-wrap gap-3 pt-2'>{actions}</div>}
          </div>
          {notices.length > 0 && (
            <section aria-labelledby={`${id}-notices`}>
              <Card className='gap-1 p-4'>
                <SectionTitle id={`${id}-notices`}>{noticesTitle}</SectionTitle>
                <ul role='list' className='flex flex-col divide-y divide-neutral-200'>
                  {notices.map(({ id: noticeId, title: noticeTitle, href, date, isNew }) => (
                    <li key={noticeId} className='flex flex-col gap-1 py-3'>
                      <Link href={href} size='s'>
                        {noticeTitle}
                      </Link>
                      <div className='flex flex-wrap items-center gap-2'>
                        <Label2 className='text-neutral-700'>{date}</Label2>
                        {isNew && (
                          <Tag size='s' color='success'>
                            New
                          </Tag>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
                {noticesHref && (
                  <Link
                    href={noticesHref}
                    size='s'
                    suffixIcon={<ChevronRight aria-hidden />}
                    className='mobile:min-h-11'
                  >
                    View all notices
                  </Link>
                )}
              </Card>
            </section>
          )}
        </div>
      </div>
      <MinistryTicker updates={updates} />
      {figures.length > 0 && (
        <section aria-labelledby={`${id}-figures`} className='bg-neutral-0'>
          <div className='mobile:px-4 mobile:py-8 mx-auto flex max-w-[75rem] flex-col gap-6 px-6 py-12'>
            <SectionTitle id={`${id}-figures`} className='text-2xl leading-8'>
              {figuresTitle}
            </SectionTitle>
            <dl className='grid grid-cols-2 gap-4 lg:grid-cols-4'>
              {figures.map(({ value, label }) => (
                <div
                  key={label}
                  className='bg-primary-50 mobile:p-4 flex min-w-0 flex-col-reverse justify-end gap-1 rounded-lg p-6'
                >
                  <dt>
                    <Label1 className='text-neutral'>{label}</Label1>
                  </dt>
                  <dd className='text-primary-800 mobile:text-2xl m-0 text-3xl font-semibold wrap-anywhere'>
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            {figuresNote && <Body2 className='text-neutral-700'>{figuresNote}</Body2>}
          </div>
        </section>
      )}
    </div>
  );
}

export type { IMinistryFigure, IMinistryHeroProps, IMinistryNotice, IMinistryUpdate };
export { MinistryHero, MinistryTicker };
