import { ComponentProps, ReactNode } from 'react';

import {
  Alert,
  AlertContent,
  AlertDescription,
  AlertTitle,
  type TAlertStatus,
} from '@/components/ui/alert';
import { Link } from '@/components/ui/link';
import { cn } from '@/lib/utils';

import type { IStepError } from '@/components/blocks/journey-progress/types';

interface IStepAlertProps extends Omit<ComponentProps<typeof Alert>, 'title' | 'type'> {
  title: ReactNode;
  status?: TAlertStatus;
}

/** Message inside a step. Read out when it appears. */
function StepAlert({ className, title, children, ...props }: IStepAlertProps) {
  return (
    <Alert live type='system' className={cn('items-start rounded-md px-4', className)} {...props}>
      <AlertContent className='flex-col items-start gap-1'>
        <AlertTitle>{title}</AlertTitle>
        {children && <AlertDescription>{children}</AlertDescription>}
      </AlertContent>
    </Alert>
  );
}

interface IStepErrorSummaryProps extends Omit<ComponentProps<typeof Alert>, 'title' | 'type'> {
  title: ReactNode;
  errors: IStepError[];
}

/** Lists the errors of a step, each one a link to its field. */
function StepErrorSummary({ title, errors, ...props }: IStepErrorSummaryProps) {
  return (
    <StepAlert status='error' title={title} {...props}>
      <ul className='m-0 flex list-none flex-col gap-1 p-0'>
        {errors.map(({ fieldId, message }) => (
          <li key={fieldId}>
            <Link
              href={`#${fieldId}`}
              size='s'
              underline='always'
              className='text-error-text hover:text-error-text active:text-error-text'
            >
              {message}
            </Link>
          </li>
        ))}
      </ul>
    </StepAlert>
  );
}

export { StepAlert, StepErrorSummary };
