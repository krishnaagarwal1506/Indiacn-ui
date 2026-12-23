'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { ChevronDown } from 'lucide-react';
import { ComponentProps, createContext, ReactNode, useContext, useId } from 'react';

import { Button } from '@/components/ui/button';
import { Collapse, CollapseContent, CollapseTrigger } from '@/components/ui/collapse';
import { Body2, Body3, Label2, Title2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 result list row: 12px 20px padding on neutral-0 with a 1px neutral-300
 * bottom border. Header: a 40px icon box (4px radius; primary-50, or primary-100
 * and warning-100), 12px to the title block, whose lines are 8px apart, then
 * status, metadata and actions 16px apart. Details: a three-column grid with
 * 20px gaps that starts 20px below the header; two columns with a 16px gap at
 * 768px and below, where the icon box is hidden and the padding is 16px.
 *
 * Departures from 3.4: one set of parts instead of five layout classes (v1-v5);
 * the details toggle is a real button named after the row; at 768px and below
 * the status and metadata wrap under the title, where 3.4 hides them and expects
 * a second copy in the details, and the actions drop to their own line when they
 * do not fit beside the title; labels are neutral-600.
 */

const TITLE_ID_CONTEXT = createContext<string | undefined>(undefined);

/** Results as a list of rows (UX4G 3.4 Result List). Name it with `aria-label`. */
function ResultList({ className, ...props }: ComponentProps<'ul'>) {
  return (
    // `role` restores list semantics that Safari drops with `list-style: none`.
    <ul
      role='list'
      data-slot='result-list'
      className={cn('m-0 w-full list-none p-0', className)}
      {...props}
    />
  );
}

interface IResultListItemProps extends ComponentProps<'li'> {
  /** Whether the details are shown. Use with `onOpenChange`. */
  open?: boolean;
  /** Whether the details start open. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** One result: a `ResultListHeader` and optional `ResultListDetails`. */
function ResultListItem({
  className,
  open,
  defaultOpen,
  onOpenChange,
  ...props
}: IResultListItemProps) {
  const titleId = useId();

  return (
    <TITLE_ID_CONTEXT.Provider value={titleId}>
      <Collapse asChild open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
        <li
          data-slot='result-list-item'
          className={cn(
            'bg-neutral-0 mobile:p-4 m-0 border-b border-neutral-300 px-5 py-3',
            className,
          )}
          {...props}
        />
      </Collapse>
    </TITLE_ID_CONTEXT.Provider>
  );
}

/** Row holding the icon, info, status or metadata, and actions, in that order. */
function ResultListHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot='result-list-header'
      className={cn('mobile:flex-wrap mobile:gap-3 flex items-center gap-x-4', className)}
      {...props}
    />
  );
}

const RESULT_LIST_ICON_VARIANTS = cva(
  'mobile:hidden -me-1 flex size-10 shrink-0 items-center justify-center rounded-[0.25rem] [&>svg]:size-5',
  {
    variants: {
      color: {
        primary: 'bg-primary-50 text-primary',
        soft: 'bg-primary-100 text-primary',
        warning: 'bg-warning-100 text-warning-text dark:bg-warning-50',
      },
    },
    defaultVariants: { color: 'primary' },
  },
);

interface IResultListIconProps
  extends Omit<ComponentProps<'div'>, 'color'>,
    VariantProps<typeof RESULT_LIST_ICON_VARIANTS> {}

/** Decorative icon box. Hidden at 768px and below, as in 3.4. */
function ResultListIcon({ className, color, ...props }: IResultListIconProps) {
  return (
    <div
      aria-hidden
      data-slot='result-list-icon'
      className={cn(RESULT_LIST_ICON_VARIANTS({ color }), className)}
      {...props}
    />
  );
}

/** Title block: the title with its reference, department or tag. */
function ResultListInfo({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot='result-list-info'
      className={cn('mobile:flex-[1_1_10rem] me-auto flex min-w-0 flex-col gap-2', className)}
      {...props}
    />
  );
}

/** Puts parts of the title block on one wrapping line, such as a reference and a department. */
function ResultListRow({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div className={cn('flex flex-wrap items-center gap-x-4 gap-y-1', className)} {...props} />
  );
}

/** Name of the result. Rendered as a level 3 heading unless `aria-level` says otherwise. */
function ResultListTitle({ className, ...props }: ComponentProps<'h3'>) {
  const titleId = useContext(TITLE_ID_CONTEXT);

  return (
    <Title2
      id={titleId}
      role='heading'
      aria-level={3}
      className={cn('text-neutral m-0 text-base/5 tracking-normal', className)}
      {...props}
    />
  );
}

/** Reference, transaction or grievance number. */
function ResultListId({ className, ...props }: ComponentProps<'p'>) {
  return <Body3 className={cn('m-0 tracking-normal text-neutral-700', className)} {...props} />;
}

/** Department or owner, in the primary colour. */
function ResultListDepartment({ className, ...props }: ComponentProps<'span'>) {
  return (
    <Label2 className={cn('text-primary font-semibold tracking-normal', className)} {...props} />
  );
}

interface IResultListMetaProps extends ComponentProps<'div'> {
  /** `stacked` lines up at the end, one per line; `inline` sits on one row. */
  layout?: 'stacked' | 'inline';
}

/** Status, dates or amounts beside the actions. Moves under the title on small screens. */
function ResultListMeta({ className, layout = 'stacked', ...props }: IResultListMetaProps) {
  return (
    <div
      data-slot='result-list-meta'
      className={cn(
        'mobile:order-last mobile:w-full mobile:flex-row mobile:flex-wrap mobile:items-center mobile:gap-3 flex shrink-0',
        layout === 'stacked' ? 'flex-col items-end gap-1' : 'items-center gap-3',
        className,
      )}
      {...props}
    />
  );
}

/** One piece of metadata, with an optional leading icon. */
function ResultListMetaItem({ className, ...props }: ComponentProps<'span'>) {
  return (
    <Label2
      className={cn(
        'inline-flex items-center gap-1 tracking-normal text-neutral-600 [&>svg]:size-4 [&>svg]:shrink-0',
        className,
      )}
      {...props}
    />
  );
}

/** Buttons at the end of the header, including the `ResultListToggle`. */
function ResultListActions({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot='result-list-actions'
      className={cn('mobile:ms-auto mobile:gap-3 flex shrink-0 items-center gap-4', className)}
      {...props}
    />
  );
}

interface IResultListToggleProps extends Omit<ComponentProps<typeof Button>, 'children'> {
  /** What the button does. The row's title is added, so each toggle has its own name. */
  label?: string;
}

/** Shows or hides the row's `ResultListDetails`. */
function ResultListToggle({
  className,
  label = 'Toggle details',
  ...props
}: IResultListToggleProps) {
  const titleId = useContext(TITLE_ID_CONTEXT);
  const toggleId = useId();

  return (
    <CollapseTrigger asChild>
      <Button
        id={toggleId}
        iconButton
        size='s'
        variant='text'
        color='neutral'
        aria-label={label}
        aria-labelledby={`${toggleId} ${titleId}`}
        className={cn('group/toggle', className)}
        {...props}
      >
        <ChevronDown
          aria-hidden
          className='size-6 transition-transform duration-200 group-data-[state=open]/toggle:rotate-180 motion-reduce:transition-none'
        />
      </Button>
    </CollapseTrigger>
  );
}

/** Collapsible grid of `ResultListDetail`s, as a description list. */
function ResultListDetails({ className, children, ...props }: ComponentProps<'dl'>) {
  return (
    <CollapseContent className='motion-reduce:data-[state]:animate-none'>
      <dl
        data-slot='result-list-details'
        className={cn('mobile:grid-cols-2 mobile:gap-4 m-0 grid grid-cols-3 gap-5 pt-5', className)}
        {...props}
      >
        {children}
      </dl>
    </CollapseContent>
  );
}

interface IResultListDetailProps extends Omit<ComponentProps<'div'>, 'children'> {
  label: ReactNode;
  children: ReactNode;
  /** Take the full width of the grid. */
  fullWidth?: boolean;
}

/** One label and value in the details. */
function ResultListDetail({
  className,
  label,
  fullWidth = false,
  children,
  ...props
}: IResultListDetailProps) {
  return (
    <div
      className={cn('flex min-w-0 flex-col gap-1', fullWidth && 'col-span-full', className)}
      {...props}
    >
      <dt>
        <Label2 className='tracking-normal text-neutral-600'>{label}</Label2>
      </dt>
      <dd className='m-0'>
        <Body2 className='m-0 leading-5.5 tracking-normal text-neutral-700'>{children}</Body2>
      </dd>
    </div>
  );
}

export {
  ResultList,
  ResultListActions,
  ResultListDepartment,
  ResultListDetail,
  ResultListDetails,
  ResultListHeader,
  ResultListIcon,
  ResultListId,
  ResultListInfo,
  ResultListItem,
  ResultListMeta,
  ResultListMetaItem,
  ResultListRow,
  ResultListTitle,
  ResultListToggle,
  RESULT_LIST_ICON_VARIANTS,
};
