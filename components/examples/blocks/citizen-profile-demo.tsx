'use client';

import { useState } from 'react';

import { ContactCard } from '@/components/blocks/citizen-profile/contact-card';
import {
  CITIZEN,
  CONTACT,
  DELETE_POLICY,
  handlePreviewAction,
  LANGUAGES,
  NAV,
  SIGN_OUT,
  USER,
} from '@/components/blocks/citizen-profile/data';
import { DeleteAccount } from '@/components/blocks/citizen-profile/delete-account';
import { ProfileSummary } from '@/components/blocks/citizen-profile/profile-summary';
import { DashboardShell } from '@/components/blocks/portal-shell/dashboard-shell';
import { PageTitle } from '@/components/blocks/portal-shell/titles';

export { default as CitizenProfileDefault } from '@/components/blocks/citizen-profile/page';

/** The contact form open. */
export function CitizenProfileEditing() {
  const [contact, setContact] = useState(CONTACT);

  return (
    <DashboardShell nav={NAV} user={USER} navFooter={SIGN_OUT}>
      <PageTitle>Profile</PageTitle>
      <ProfileSummary citizen={CITIZEN} />
      <ContactCard contact={contact} languages={LANGUAGES} onSave={setContact} defaultEditing />
    </DashboardShell>
  );
}

/** The confirmation before an account is deleted. */
export function CitizenProfileDeleteAccount() {
  return (
    <DashboardShell nav={NAV} user={USER} navFooter={SIGN_OUT}>
      <PageTitle>Profile</PageTitle>
      <ProfileSummary citizen={CITIZEN} />
      <DeleteAccount policy={DELETE_POLICY} onDelete={handlePreviewAction} defaultOpen />
    </DashboardShell>
  );
}
