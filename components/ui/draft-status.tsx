import { cva, type VariantProps } from 'class-variance-authority';
import { CircleAlert, CircleCheck, FileClock } from 'lucide-react';
import { ComponentProps, ReactNode } from 'react';

import { Spinner } from '@/components/ui/spinner';
import { Body2, Body3, Title2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 draft status. Bar: 1rem 1.5rem padding (1rem at 767px and below),
 * 0.5rem radius, on the -50 tint.
 * - saving: warning tint, 20px spinner, 12px/18px neutral text, right-aligned
 * - saved: success tint, 20px check, the same text, right-aligned
 * - success: success tint, 20px check, 14px success text, left-aligned
 * Banner (`draft-status-bar`): text on the left, actions on the right; below
 * 768px it stacks, hides its icon and the buttons share the row.
 *
 * Beyond 3.4: an `error` status for a failed save, and `role="status"` so each
 * change is read out.
 */
const DRAFT_STATUS_VARIANTS = cva('flex items-center rounded-md px-6 py-4 max-md:px-4', {
  variants: {
    status: {
      saving: 'bg-warning-50 justify-end gap-2',
      saved: 'bg-success-50 justify-end gap-2',
      success: 'bg-success-50 justify-start gap-4',
      error: 'bg-error-50 justify-end gap-2',
    },
  },
  defaultVariants: { status: 'saving' },
});

type TDraftStatus = NonNullable<VariantProps<typeof DRAFT_STATUS_VARIANTS>['status']>;

/** Default text. `time` is added when it is known. */
function defaultMessage(status: TDraftStatus, time?: string) {
  switch (status) {
    case 'saving':
      return 'Saving';
    case 'saved':
      return time ? `Saved ${time}` : 'Saved';
    case 'success':
      return time ? `Draft saved successfully at ${time}` : 'Draft saved successfully';
    case 'error':
      return 'Could not save draft';
  }
}

interface IDraftStatusProps extends ComponentProps<'div'> {
  status: TDraftStatus;
  /** When the draft was saved, already formatted, such as "3:14 PM". */
  time?: string;
}

/**
 * Tells people whether their form is being saved (UX4G 3.4 Draft Status).
 * Keep one mounted and change its `status`, so screen readers hear each change.
 * Pass children to replace the default English text.
 */
function DraftStatus({ className, status, time, children, ...props }: IDraftStatusProps) {
  return (
    <div
      data-slot='draft-status'
      data-status={status}
      role='status'
      className={cn(DRAFT_STATUS_VARIANTS({ status }), className)}
      {...props}
    >
      {status === 'saving' && <Spinner decorative size='s' className='shrink-0' />}
      {(status === 'saved' || status === 'success') && (
        <CircleCheck aria-hidden className='text-success-icon size-5 shrink-0' />
      )}
      {status === 'error' && (
        <CircleAlert aria-hidden className='text-error-icon size-5 shrink-0' />
      )}
      {status === 'success' ? (
        <Body2 className='text-success-text tracking-normal'>
          {children ?? defaultMessage(status, time)}
        </Body2>
      ) : (
        <Body3
          className={cn(
            'leading-[1.125rem] tracking-normal',
            status === 'error' ? 'text-error-text' : 'text-neutral-700',
          )}
        >
          {children ?? defaultMessage(status, time)}
        </Body3>
      )}
    </div>
  );
}

interface IDraftBannerProps extends Omit<ComponentProps<'section'>, 'title'> {
  /** What was found, such as "You have an unfinished application". Names the banner. */
  title: ReactNode;
  /** Text below the title, such as when it was last saved. */
  description?: ReactNode;
  /** Beside the title, such as a `Tag` with the expiry. */
  tag?: ReactNode;
  /** Buttons, such as Discard and Resume. */
  actions?: ReactNode;
  /** `error` is for a draft that has expired or cannot be opened. */
  tone?: 'warning' | 'error';
  /** Icon on the left. Hidden below 768px. */
  icon?: ReactNode;
}

/** Banner that offers to resume or discard a saved draft (UX4G 3.4 Draft Status Banner). */
function DraftBanner({
  className,
  title,
  description,
  tag,
  actions,
  tone = 'warning',
  icon,
  ...props
}: IDraftBannerProps) {
  const isError = tone === 'error';

  return (
    <section
      data-slot='draft-banner'
      className={cn(
        'flex items-center justify-between gap-4 rounded-md px-6 py-4 max-md:flex-col max-md:items-stretch max-md:px-4',
        isError ? 'bg-error-50' : 'bg-warning-50',
        className,
      )}
      {...props}
    >
      <div className='flex min-w-0 items-center gap-4'>
        <div
          aria-hidden
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-md max-md:hidden [&>svg]:size-5',
            isError ? 'bg-error-100 text-error-text' : 'bg-warning-100 text-warning-text',
          )}
        >
          {icon ?? (isError ? <CircleAlert /> : <FileClock />)}
        </div>
        <div className='flex min-w-0 flex-col gap-1'>
          <div className='flex flex-wrap items-center gap-2'>
            <Title2 className='text-neutral leading-5 font-bold tracking-normal'>{title}</Title2>
            {tag}
          </div>
          {description && <Body2 className='tracking-normal text-neutral-700'>{description}</Body2>}
        </div>
      </div>
      {actions && (
        <div className='flex shrink-0 items-center gap-4 max-md:w-full max-md:[&>*]:flex-1'>
          {actions}
        </div>
      )}
    </section>
  );
}

export type { IDraftBannerProps, IDraftStatusProps, TDraftStatus };

export { DraftBanner, DraftStatus, DRAFT_STATUS_VARIANTS };
