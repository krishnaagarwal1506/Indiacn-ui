'use client';

import { CircleUserRound, Mail, MapPin, UserRound } from 'lucide-react';
import { useCallback, useState } from 'react';

import {
  ConsentCapture,
  ConsentHistory,
  ConsentLog,
  type IConsentLogItem,
  type IConsentRecord,
  type IConsentRequestItem,
} from '@/components/blocks/consent-capture';
import { Body2 } from '@/components/ui/typography';

/** Stands in for a call to your server. */
const noop = () => undefined;

const ITEMS: IConsentRequestItem[] = [
  {
    id: 'documents',
    title: 'Documents',
    subItems: [
      { id: 'aadhaar', label: 'Aadhaar Card', required: true },
      { id: 'pan', label: 'PAN' },
      { id: 'driving-licence', label: 'Driving Licence' },
    ],
  },
  {
    id: 'profile',
    title: 'Profile information',
    description: 'Name, Date of Birth, Gender',
    icon: <CircleUserRound />,
    required: true,
  },
  { id: 'email', title: 'Get your email', icon: <Mail /> },
  { id: 'picture', title: 'Get your profile picture', icon: <UserRound /> },
  { id: 'location', title: 'Location', icon: <MapPin /> },
];

const REQUEST = {
  items: ITEMS,
  description:
    'The Revenue Department needs these details to check your Income Certificate application.',
  validUntil: '8 Oct 2026',
  validityNote: 'Today + 30 days',
  onEditValidity: noop,
  onAllow: noop,
  onDeny: noop,
  footer: 'Revenue Department, Government of Maharashtra',
};

const LOG_ITEMS: IConsentLogItem[] = [
  {
    id: 'documents',
    title: 'Documents',
    status: 'partly-shared',
    subItems: [
      { id: 'aadhaar', label: 'Aadhaar Card', status: 'shared' },
      { id: 'pan', label: 'PAN', status: 'not-shared' },
      { id: 'driving-licence', label: 'Driving Licence', status: 'not-shared' },
    ],
  },
  {
    id: 'profile',
    title: 'Profile information',
    description: 'Name, Date of Birth, Gender',
    icon: <CircleUserRound />,
    status: 'shared',
  },
  { id: 'email', title: 'Get your email', icon: <Mail />, status: 'shared' },
  { id: 'picture', title: 'Get your profile picture', icon: <UserRound />, status: 'not-shared' },
  { id: 'location', title: 'Location', icon: <MapPin />, status: 'not-shared' },
];

const SHARING_ITEMS: IConsentRequestItem[] = [
  {
    id: 'bank',
    title: 'Bank of India',
    required: true,
    details: [
      { label: 'Data shared', value: 'Aadhaar, Name' },
      { label: 'Purpose', value: 'Account matching' },
      { label: 'Kept for', value: '1 year' },
    ],
  },
  {
    id: 'payment',
    title: 'Payment Corp',
    required: true,
    details: [
      { label: 'Data shared', value: 'Transaction ID' },
      { label: 'Purpose', value: 'Payment processing' },
      { label: 'Kept for', value: '90 days' },
    ],
  },
  {
    id: 'sms',
    title: 'SMS Gateway',
    details: [
      { label: 'Data shared', value: 'Mobile Number' },
      { label: 'Purpose', value: 'Status alerts' },
      { label: 'Kept for', value: 'Scheme duration' },
    ],
  },
];

const MANAGED_ITEMS: IConsentLogItem[] = [
  {
    id: 'bank',
    title: 'Bank of India',
    description: 'Aadhaar, Name',
    status: 'active',
    required: true,
  },
  {
    id: 'payment',
    title: 'Payment Corp',
    description: 'Transaction ID',
    status: 'active',
    required: true,
  },
  {
    id: 'sms',
    title: 'SMS Gateway',
    description: 'Mobile Number',
    status: 'active',
    withdrawImpact:
      'Withdrawing consent for SMS Gateway will stop status alerts to your mobile number. This will not affect your PM Kisan bank transfers.',
  },
];

const RECORDS: IConsentRecord[] = [
  {
    id: '1',
    scheme: 'PM Kisan',
    recipient: 'Bank of India',
    data: 'Aadhaar, Name',
    givenOn: '12 Jan 2024',
    status: 'active',
    href: '#consent-1',
  },
  {
    id: '2',
    scheme: 'PM Kisan',
    recipient: 'Payment Corp',
    data: 'Transaction ID',
    givenOn: '12 Jan 2024',
    status: 'active',
    href: '#consent-2',
  },
  {
    id: '3',
    scheme: 'PM Kisan',
    recipient: 'SMS Gateway',
    data: 'Mobile Number',
    givenOn: '15 Jan 2024',
    status: 'withdrawn',
    href: '#consent-3',
  },
  {
    id: '4',
    scheme: 'PMAY',
    recipient: 'Housing Board',
    data: 'Address, Income',
    givenOn: '3 Mar 2023',
    status: 'expired',
    href: '#consent-4',
  },
];

export function ConsentCaptureDefault() {
  return <ConsentCapture {...REQUEST} />;
}

export function ConsentCaptureColumn() {
  return (
    <ConsentCapture
      {...REQUEST}
      layout='column'
      aside={
        <Body2 className='text-lg leading-7 text-inherit'>
          You decide what to share. You can withdraw your consent at any time.
        </Body2>
      }
    />
  );
}

export function ConsentCaptureFull() {
  return <ConsentCapture {...REQUEST} layout='full' />;
}

export function ConsentCaptureNotGiven() {
  return <ConsentCapture {...REQUEST} initialStep='denied' />;
}

export function ConsentCaptureLog() {
  const [items, setItems] = useState(LOG_ITEMS);
  const handleWithdrawAll = useCallback(() => {
    setItems(current =>
      current.map(({ subItems, ...item }) => ({
        ...item,
        status: 'withdrawn',
        subItems: subItems?.map(sub => ({ ...sub, status: 'withdrawn' })),
      })),
    );
  }, []);

  return (
    <ConsentLog
      items={items}
      givenOn='8 Sep 2026, 11:20 AM IST'
      validUntil='8 Oct 2026'
      validityNote='Given date + 30 days'
      onEditValidity={noop}
      historyHref='#history'
      withdrawAllImpact='The Revenue Department will stop getting this information. Your Income Certificate application may be delayed.'
      onWithdrawAll={handleWithdrawAll}
      onClose={noop}
    />
  );
}

export function ConsentCaptureDataSharing() {
  return (
    <ConsentCapture
      title='Data sharing consent'
      scheme='PM Kisan'
      description='To enable Direct Benefit Transfer for PM Kisan, the Agriculture Department will share your details with these third parties. Please review and confirm your consent.'
      items={SHARING_ITEMS}
      onAllow={noop}
      onDeny={noop}
    />
  );
}

function ManagedConsents({ initialWithdraw }: { initialWithdraw?: string }) {
  const [items, setItems] = useState(MANAGED_ITEMS);
  const handleWithdraw = useCallback((id: string) => {
    setItems(current =>
      current.map(item => (item.id === id ? { ...item, status: 'withdrawn' } : item)),
    );
  }, []);

  return (
    <ConsentLog
      title='Manage your data sharing consents'
      scheme='PM Kisan'
      description='You can review and withdraw optional consents below.'
      items={items}
      historyHref='#history'
      withdrawNote='You can give this consent again at any time.'
      initialWithdraw={initialWithdraw}
      onWithdrawItem={handleWithdraw}
    />
  );
}

export function ConsentCaptureManage() {
  return <ManagedConsents />;
}

export function ConsentCaptureWithdraw() {
  return <ManagedConsents initialWithdraw='sms' />;
}

export function ConsentCaptureHistory() {
  return <ConsentHistory records={RECORDS} backHref='#manage' downloadHref='#history.pdf' />;
}
