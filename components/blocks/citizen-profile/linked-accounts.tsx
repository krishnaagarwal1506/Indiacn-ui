import { LinkedAccountRow } from '@/components/blocks/citizen-profile/linked-account-row';
import { ProfileCard } from '@/components/blocks/citizen-profile/profile-card';
import { SectionTitle } from '@/components/blocks/portal-shell/titles';

import type { ILinkedAccount, TActionResult } from '@/components/blocks/citizen-profile/types';

interface ILinkedAccountsProps {
  accounts: ILinkedAccount[];
  /** Starts linking an account. Without it, accounts that are not linked have no button. */
  onConnect?: (id: string) => TActionResult | Promise<TActionResult>;
}

/** Services the account is linked to. */
function LinkedAccounts({ accounts, onConnect }: ILinkedAccountsProps) {
  return (
    <ProfileCard>
      <SectionTitle>Linked accounts</SectionTitle>
      <ul role='list' className='m-0 list-none p-0'>
        {accounts.map(account => (
          <LinkedAccountRow key={account.id} account={account} onConnect={onConnect} />
        ))}
      </ul>
    </ProfileCard>
  );
}

export { LinkedAccounts };
