import { ReactNode } from 'react';

import {
  type IInlineFrameProps,
  InlineFrame,
} from '@/components/blocks/inline-feedback/inline-frame';
import { FlowActions } from '@/components/blocks/portal-shell/flow-shell';
import { Alert, AlertContent, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

interface IOfficerNoteProps extends IInlineFrameProps {
  /** Role of the officer, such as `Revenue Inspector`. */
  officer: string;
  /** Date and time to show. */
  date: string;
  /** What the officer wrote. */
  children: ReactNode;
  /** Page where the documents can be sent again. */
  resubmitHref: string;
}

/** A note from the officer who reviews the application. */
function OfficerNote({ officer, date, children, resubmitHref, ...frame }: IOfficerNoteProps) {
  return (
    <InlineFrame
      title='Note from the reviewing officer'
      description='Read the note and send the documents again.'
      {...frame}
    >
      <Alert type='system' status='warning' className='items-start rounded-lg px-4'>
        <AlertContent className='flex-col gap-2'>
          <AlertTitle>
            {officer}, {date}
          </AlertTitle>
          <AlertDescription>{children}</AlertDescription>
        </AlertContent>
      </Alert>
      <FlowActions>
        <Button asChild>
          <a href={resubmitHref}>Resubmit documents</a>
        </Button>
      </FlowActions>
    </InlineFrame>
  );
}

export { OfficerNote };
