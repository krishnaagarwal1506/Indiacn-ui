import { ReactNode } from 'react';

import { InputMessage } from '@/components/ui/input';

/** An error that belongs to the whole step. */
function ActionError({ children }: { children?: ReactNode }) {
  return (
    <div role='alert' className='empty:hidden'>
      {children && <InputMessage status='error'>{children}</InputMessage>}
    </div>
  );
}

export { ActionError };
