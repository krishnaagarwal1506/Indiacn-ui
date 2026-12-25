import { ReactNode } from 'react';

import { INLINE_ALERT } from '@/components/blocks/consent-capture/utils';
import { Alert, AlertContent, AlertDescription } from '@/components/ui/alert';

/** A warning or error inside the form box, read out when it appears. */
function InlineAlert({ status, children }: { status: 'warning' | 'error'; children: ReactNode }) {
  return (
    <Alert live type='system' status={status} className={INLINE_ALERT}>
      <AlertContent>
        <AlertDescription>{children}</AlertDescription>
      </AlertContent>
    </Alert>
  );
}

export { InlineAlert };
