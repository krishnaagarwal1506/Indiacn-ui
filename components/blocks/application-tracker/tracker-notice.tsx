import { ComponentProps, ReactNode } from 'react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { cn } from '@/lib/utils';

const NOTICE_BORDERS = {
  info: 'border-info-border',
  success: 'border-success-border',
  warning: 'border-warning-border',
  error: 'border-error-border',
} as const;

interface ITrackerNoticeProps
  extends Omit<ComponentProps<typeof Alert>, 'title' | 'type' | 'layout' | 'status'> {
  status: keyof typeof NOTICE_BORDERS;
  title: ReactNode;
}

/** Tinted message at the top of a tracker. Set `live` when it appears after an action. */
function TrackerNotice({ className, status, title, children, ...props }: ITrackerNoticeProps) {
  return (
    <Alert
      type='system'
      status={status}
      className={cn(
        'items-start gap-2 rounded-lg border px-4 max-md:flex-nowrap',
        NOTICE_BORDERS[status],
        className,
      )}
      {...props}
    >
      <div className='flex min-w-0 flex-1 flex-col gap-1 break-words'>
        <AlertTitle className='font-semibold'>{title}</AlertTitle>
        {children && <AlertDescription>{children}</AlertDescription>}
      </div>
    </Alert>
  );
}

export type { ITrackerNoticeProps };
export { TrackerNotice };
