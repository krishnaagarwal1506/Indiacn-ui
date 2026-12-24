'use client';

import { FileText, Mail, MapPin, UserRound } from 'lucide-react';

import { ConsentItem, ConsentList } from '@/components/ui/consent-item';
import { Tag } from '@/components/ui/tag';
import { Body2 } from '@/components/ui/typography';

const DOCUMENTS = [
  { value: 'aadhaar', label: 'Aadhaar Card', required: true },
  { value: 'pan', label: 'PAN' },
  { value: 'driving-licence', label: 'Driving Licence' },
];

const SHARED_DOCUMENTS = [
  { value: 'aadhaar', label: 'Aadhaar Card', end: <Tag color='success'>Shared</Tag> },
  { value: 'pan', label: 'PAN', end: <Tag color='neutral'>Not shared</Tag> },
];

export function ConsentItemDefault() {
  return (
    <ConsentList aria-label='Information to share' className='max-w-lg'>
      <ConsentItem title='Documents' subItems={DOCUMENTS} />
      <ConsentItem
        value='profile'
        icon={<UserRound />}
        title='Profile information'
        description='Name, Date of Birth, Gender'
      />
      <ConsentItem value='email' icon={<Mail />} title='Get your email' />
      <ConsentItem value='location' icon={<MapPin />} title='Location' />
    </ConsentList>
  );
}

export function ConsentItemPurpose() {
  return (
    <ConsentList aria-label='Who gets your data' className='max-w-lg'>
      <ConsentItem
        required
        value='bank'
        title='Bank of India'
        description='Gets your Aadhaar and name'
      >
        <Body2 className='text-neutral-700'>To match your account. Kept for 1 year.</Body2>
      </ConsentItem>
      <ConsentItem value='sms' title='SMS Gateway' description='Gets your mobile number'>
        <Body2 className='text-neutral-700'>
          To send status alerts. Kept until the scheme ends.
        </Body2>
      </ConsentItem>
    </ConsentList>
  );
}

export function ConsentItemError() {
  return (
    <ConsentList aria-label='Information needed' className='max-w-lg'>
      <ConsentItem
        required
        value='income'
        icon={<FileText />}
        title='Income records'
        description='From the Income Tax Department'
        error='Tick this to continue with your application.'
      />
    </ConsentList>
  );
}

export function ConsentItemStatus() {
  return (
    <ConsentList aria-label='Information you shared' className='max-w-lg'>
      <ConsentItem
        title='Documents'
        end={<Tag color='warning'>Partly shared</Tag>}
        subItems={SHARED_DOCUMENTS}
      />
      <ConsentItem
        icon={<UserRound />}
        title='Profile information'
        description='Name, Date of Birth, Gender'
        end={<Tag color='success'>Shared</Tag>}
      />
      <ConsentItem icon={<MapPin />} title='Location' end={<Tag color='neutral'>Not shared</Tag>} />
    </ConsentList>
  );
}
