import { Check, Minus } from 'lucide-react';

import { PASSWORD_RULES } from '@/components/blocks/sign-up/utils';
import { cn } from '@/lib/utils';

/** The rules a password has to follow, each marked as met or not yet. */
function PasswordRules({ id, password }: { id: string; password: string }) {
  return (
    <ul id={id} aria-label='Password rules' className='m-0 flex list-none flex-col gap-1.5 p-0'>
      {PASSWORD_RULES.map(({ id: ruleId, label, test }) => {
        const met = test.test(password);
        const Icon = met ? Check : Minus;
        return (
          <li
            key={ruleId}
            className={cn(
              'flex items-start gap-2 text-sm',
              met ? 'text-success-text' : 'text-neutral-700',
            )}
          >
            <Icon aria-hidden className='mt-0.5 size-4 shrink-0' />
            <div>
              {label}
              <div className='sr-only'>{met ? ' (done)' : ' (not yet)'}</div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export { PasswordRules };
