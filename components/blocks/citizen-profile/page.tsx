'use client';

import { useState } from 'react';

import { ContactCard } from '@/components/blocks/citizen-profile/contact-card';
import {
  CHANNELS,
  CITIZEN,
  CONTACT,
  DELETE_POLICY,
  handleNotificationChange,
  handlePreviewAction,
  IDENTITY,
  LANGUAGES,
  LINKED_ACCOUNTS,
  NAV,
  SIGN_OUT,
  USER,
} from '@/components/blocks/citizen-profile/data';
import { DeleteAccount } from '@/components/blocks/citizen-profile/delete-account';
import { IdentityCard } from '@/components/blocks/citizen-profile/identity-card';
import { LinkedAccounts } from '@/components/blocks/citizen-profile/linked-accounts';
import { NotificationSettings } from '@/components/blocks/citizen-profile/notification-settings';
import { ProfileSummary } from '@/components/blocks/citizen-profile/profile-summary';
import { DashboardShell } from '@/components/blocks/portal-shell/dashboard-shell';
import { PageTitle } from '@/components/blocks/portal-shell/titles';
import { Body2 } from '@/components/ui/typography';

/** A citizen's account. Replace the sample data, and the handlers with calls to your server. */
export default function Page() {
  const [contact, setContact] = useState(CONTACT);

  return (
    <DashboardShell nav={NAV} user={USER} navFooter={SIGN_OUT}>
      <div className='flex flex-col gap-1'>
        <PageTitle>Profile</PageTitle>
        <Body2 className='m-0 text-neutral-700'>
          Manage your account details, linked services and notifications
        </Body2>
      </div>
      <ProfileSummary citizen={CITIZEN} />
      <IdentityCard {...IDENTITY} />
      <ContactCard contact={contact} languages={LANGUAGES} onSave={setContact} />
      <LinkedAccounts accounts={LINKED_ACCOUNTS} onConnect={handlePreviewAction} />
      <NotificationSettings channels={CHANNELS} onChange={handleNotificationChange} />
      <DeleteAccount policy={DELETE_POLICY} onDelete={handlePreviewAction} />
    </DashboardShell>
  );
}
