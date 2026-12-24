'use client';

import { MapPin } from 'lucide-react';

import { Combobox } from '@/components/ui/combobox';
import { Label } from '@/components/ui/label';

const STATES = [
  { value: 'AP', label: 'Andhra Pradesh' },
  { value: 'AS', label: 'Assam' },
  { value: 'KA', label: 'Karnataka' },
  { value: 'KL', label: 'Kerala' },
  { value: 'MP', label: 'Madhya Pradesh' },
  { value: 'MH', label: 'Maharashtra' },
  { value: 'TN', label: 'Tamil Nadu' },
  { value: 'UP', label: 'Uttar Pradesh' },
];

const LANGUAGES = [
  { value: 'bn', label: 'Bengali' },
  { value: 'gu', label: 'Gujarati' },
  { value: 'hi', label: 'Hindi' },
  { value: 'kn', label: 'Kannada' },
  { value: 'ml', label: 'Malayalam' },
  { value: 'ta', label: 'Tamil' },
];

export function ComboboxDefault() {
  return (
    <div className='w-full max-w-[360px]'>
      <Label htmlFor='combobox-state' className='mb-2'>
        State
      </Label>
      <Combobox id='combobox-state' options={STATES} icon={<MapPin />} />
    </div>
  );
}

export function ComboboxMultiple() {
  return (
    <div className='w-full max-w-[360px]'>
      <Label htmlFor='combobox-languages' className='mb-2'>
        Languages you speak
      </Label>
      <Combobox
        id='combobox-languages'
        type='multiple'
        options={LANGUAGES}
        defaultValue={['hi', 'ta']}
      />
    </div>
  );
}

export function ComboboxSizes() {
  return (
    <div className='flex w-full max-w-[360px] flex-col gap-4'>
      <Combobox size='s' aria-label='Small' placeholder='Small' options={STATES} />
      <Combobox size='m' aria-label='Medium' placeholder='Medium' options={STATES} />
      <Combobox size='l' aria-label='Large' placeholder='Large' options={STATES} />
    </div>
  );
}

export function ComboboxFilters() {
  return (
    <div className='flex w-full max-w-[360px] flex-col gap-5'>
      <div>
        <Label htmlFor='combobox-contains' className='mb-2'>
          Contains
        </Label>
        <Combobox id='combobox-contains' filter='contains' options={STATES} />
      </div>
      <div>
        <Label htmlFor='combobox-starts' className='mb-2'>
          Starts with
        </Label>
        <Combobox id='combobox-starts' filter='starts-with' options={STATES} />
      </div>
      <div>
        <Label htmlFor='combobox-term' className='mb-2'>
          A word starts with
        </Label>
        <Combobox id='combobox-term' filter='starts-with-term' options={STATES} />
      </div>
    </div>
  );
}

export function ComboboxStatuses() {
  return (
    <div className='flex w-full max-w-[360px] flex-col gap-5'>
      <Combobox
        aria-label='State, default'
        options={STATES}
        helpText='The state on your ration card.'
      />
      <Combobox
        aria-label='State, error'
        options={STATES}
        status='error'
        helpText='Choose a state.'
      />
      <Combobox
        aria-label='State, success'
        options={STATES}
        defaultValue='KL'
        status='success'
        helpText='Matches your address proof.'
      />
      <Combobox
        aria-label='State, warning'
        options={STATES}
        defaultValue='AS'
        status='warning'
        helpText='Different from your address proof.'
      />
      <Combobox aria-label='State, disabled' options={STATES} defaultValue='KA' disabled />
    </div>
  );
}
