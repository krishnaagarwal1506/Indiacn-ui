'use client';

import { Bell, CircleQuestionMark, ClipboardList, LayoutGrid, LogOut, User } from 'lucide-react';
import { useState } from 'react';

import {
  CitizenProfile,
  type ICitizenProfileProps,
  type IContactDetails,
} from '@/components/blocks/citizen-profile';
import { Button } from '@/components/ui/button';

const NAV = [
  { label: 'My Applications', href: '#applications', icon: <LayoutGrid aria-hidden /> },
  { label: 'Pending Tasks', href: '#tasks', icon: <ClipboardList aria-hidden /> },
  { label: 'Notifications', href: '#notifications', icon: <Bell aria-hidden /> },
  { label: 'Profile', href: '#profile', icon: <User aria-hidden />, active: true },
  { label: 'Help', href: '#help', icon: <CircleQuestionMark aria-hidden /> },
];

const USER = { name: 'Ramesh Kumar', avatar: 'RK' };

const SIGN_OUT = (
  <Button
    variant='text'
    color='neutral'
    prefixIcon={<LogOut aria-hidden />}
    className='min-h-11 justify-start'
  >
    Sign out
  </Button>
);

const CONTACT: IContactDetails = {
  email: 'ramesh.kumar@example.com',
  mobile: '9876543210',
  language: 'en',
};

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'mr', label: 'मराठी' },
];

const PROFILE = {
  nav: NAV,
  user: USER,
  navFooter: SIGN_OUT,
  languages: LANGUAGES,
  citizen: {
    name: 'Ramesh Kumar',
    initials: 'RK',
    verifications: ['Mobile verified', 'Aadhaar linked'],
  },
  identity: {
    title: 'Aadhaar-linked information',
    note: 'These details are fetched from UIDAI and can only be updated through the UIDAI portal. They sync here automatically.',
    items: [
      { label: 'Full name', value: 'Ramesh Kumar' },
      { label: 'Date of birth', value: '15 Aug 1990' },
      { label: 'Gender', value: 'Male' },
      { label: 'Aadhaar number (UID)', value: 'XXXX XXXX 4127' },
    ],
    action: { label: 'Update via UIDAI', href: 'https://uidai.gov.in/' },
  },
  linkedAccounts: [
    {
      id: 'digilocker',
      name: 'DigiLocker',
      description: 'Access and share your digital documents',
      linked: true,
      action: { label: 'View in DigiLocker', href: '#digilocker' },
    },
    {
      id: 'umang',
      name: 'UMANG App',
      description: 'Unified access to government services',
      linked: false,
    },
    {
      id: 'bank',
      name: 'Bank account for DBT',
      description: 'XXXXXX7842 · State Bank of India',
      linked: true,
      action: { label: 'Change', href: '#bank' },
    },
  ],
  notifications: [
    {
      id: 'sms',
      label: 'SMS',
      description: 'Updates via text message to your mobile',
      enabled: true,
    },
    {
      id: 'email',
      label: 'Email',
      description: 'Updates to your email address',
      enabled: true,
    },
    { id: 'push', label: 'App push', description: 'Alerts in the mobile app', enabled: false },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      description: 'Updates on your WhatsApp number',
      enabled: false,
    },
  ],
  deletePolicy:
    'This permanently deletes your account and all associated data. You will have a 30-day grace period to restore it. After that, deletion is final and cannot be undone.',
} satisfies Partial<ICitizenProfileProps>;

const PREVIEW_ERROR = {
  error: 'This is a preview, so nothing was sent. Connect your own service here.',
};

/** Replace with a call to your server. */
async function handlePreviewAction() {
  return PREVIEW_ERROR;
}

/** Replace with a call that saves the setting. */
async function handleNotificationChange() {}

/** Keeps the saved details in state, as your server would. */
function ProfileDemo(props: Pick<ICitizenProfileProps, 'defaultEditing' | 'defaultDeleteOpen'>) {
  const [contact, setContact] = useState(CONTACT);

  return (
    <CitizenProfile
      {...PROFILE}
      {...props}
      contact={contact}
      onSave={setContact}
      onConnect={handlePreviewAction}
      onNotificationChange={handleNotificationChange}
      onDelete={handlePreviewAction}
    />
  );
}

export function CitizenProfileDefault() {
  return <ProfileDemo />;
}

export function CitizenProfileEditing() {
  return <ProfileDemo defaultEditing />;
}

export function CitizenProfileDeleteAccount() {
  return <ProfileDemo defaultDeleteOpen />;
}
