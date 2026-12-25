'use client';

import { CircleCheck, TriangleAlert } from 'lucide-react';
import { useState } from 'react';

import { ActionError } from '@/components/blocks/citizen-profile/profile-card';
import { getActionError } from '@/components/blocks/citizen-profile/utils';
import { SubsectionTitle } from '@/components/blocks/portal-shell/titles';
import { Button } from '@/components/ui/button';
import { Link } from '@/components/ui/link';
import { Tag } from '@/components/ui/tag';
import { Body2 } from '@/components/ui/typography';

import type { ILinkedAccount, TActionResult } from '@/components/blocks/citizen-profile/types';

interface ILinkedAccountRowProps {
  account: ILinkedAccount;
  onConnect?: (id: string) => TActionResult | Promise<TActionResult>;
}

/** A linked service, or a button to link it. */
function LinkedAccountRow({ account, onConnect }: ILinkedAccountRowProps) {
  const { id, name, description, linked, action } = account;
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConnect = async () => {
    if (!onConnect) return;
    setPending(true);
    setError(null);
    setError(await getActionError(() => onConnect(id)));
    setPending(false);
  };

  return (
    <li className='m-0 flex flex-col gap-3 border-b border-neutral-200 py-4 first:pt-0 last:border-b-0 last:pb-0'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div className='flex min-w-0 flex-[1_1_14rem] flex-col gap-1'>
          <div className='flex flex-wrap items-center gap-2'>
            <SubsectionTitle>{name}</SubsectionTitle>
            <Tag size='s' color={linked ? 'success' : 'warning'}>
              {linked ? <CircleCheck aria-hidden /> : <TriangleAlert aria-hidden />}
              {linked ? 'Linked' : 'Not linked'}
            </Tag>
          </div>
          <Body2 className='m-0 text-neutral-700'>{description}</Body2>
        </div>
        {linked && action && (
          <Link
            href={action.href}
            size='s'
            aria-label={action.label.includes(name) ? undefined : `${action.label} ${name}`}
            className='mobile:min-h-11'
          >
            {action.label}
          </Link>
        )}
        {!linked && onConnect && (
          <Button
            size='s'
            variant='outline'
            loading={pending}
            aria-label={`Connect ${name}`}
            onClick={handleConnect}
            className='mobile:min-h-11'
          >
            Connect
          </Button>
        )}
      </div>
      {error && <ActionError message={error} />}
    </li>
  );
}

export { LinkedAccountRow };
