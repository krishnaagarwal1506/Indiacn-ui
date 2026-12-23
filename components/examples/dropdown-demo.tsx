'use client';

import { Globe, MapPin, Settings, User } from 'lucide-react';
import { useId, useState } from 'react';

import {
  Dropdown,
  DropdownCheckboxItem,
  DropdownContent,
  DropdownItem,
  DropdownLabel,
  DropdownRadioGroup,
  DropdownRadioItem,
  DropdownSeparator,
  DropdownShortcut,
  DropdownTrigger,
} from '@/components/ui/dropdown';
import { Label } from '@/components/ui/label';
import { Body2 } from '@/components/ui/typography';

const STATES = [
  { value: 'delhi', label: 'Delhi' },
  { value: 'kerala', label: 'Kerala' },
  { value: 'punjab', label: 'Punjab' },
  { value: 'assam', label: 'Assam' },
  { value: 'goa', label: 'Goa', disabled: true },
];

export function DropdownDefault() {
  return (
    <Dropdown>
      <DropdownTrigger>My account</DropdownTrigger>
      <DropdownContent>
        <DropdownLabel>My Account</DropdownLabel>
        <DropdownSeparator />
        <DropdownItem>Profile</DropdownItem>
        <DropdownItem>Settings</DropdownItem>
        <DropdownItem>Billing</DropdownItem>
        <DropdownSeparator />
        <DropdownItem>Log out</DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}

export function DropdownButtonIcon() {
  return (
    <Dropdown size='m'>
      <DropdownTrigger icon={<Settings aria-hidden />} variant='tonal'>
        Settings
      </DropdownTrigger>
      <DropdownContent>
        <DropdownItem>Preferences</DropdownItem>
        <DropdownItem>Notifications</DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}

export function DropdownWithShortcuts() {
  return (
    <Dropdown>
      <DropdownTrigger>Actions</DropdownTrigger>
      <DropdownContent className='w-56'>
        <DropdownItem>
          New Tab <DropdownShortcut>⌘T</DropdownShortcut>
        </DropdownItem>
        <DropdownItem>
          New Window <DropdownShortcut>⌘N</DropdownShortcut>
        </DropdownItem>
        <DropdownSeparator />
        <DropdownItem>
          Copy <DropdownShortcut>⌘C</DropdownShortcut>
        </DropdownItem>
        <DropdownItem>
          Paste <DropdownShortcut>⌘V</DropdownShortcut>
        </DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}

export function DropdownDisabledItems() {
  return (
    <Dropdown>
      <DropdownTrigger>Options</DropdownTrigger>
      <DropdownContent>
        <DropdownItem>Edit</DropdownItem>
        <DropdownItem>Duplicate</DropdownItem>
        <DropdownSeparator />
        <DropdownItem disabled>Archive</DropdownItem>
        <DropdownItem disabled>Move to trash</DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}

export function DropdownCheckItems() {
  const [bookmarks, setBookmarks] = useState(true);
  const [urls, setUrls] = useState(false);
  const [sort, setSort] = useState('name');

  return (
    <Dropdown size='s'>
      <DropdownTrigger variant='outline'>View</DropdownTrigger>
      <DropdownContent>
        <DropdownCheckboxItem checked={bookmarks} onCheckedChange={setBookmarks}>
          Show bookmarks
        </DropdownCheckboxItem>
        <DropdownCheckboxItem checked={urls} onCheckedChange={setUrls}>
          Show full URLs
        </DropdownCheckboxItem>
        <DropdownSeparator />
        <DropdownRadioGroup value={sort} onValueChange={setSort}>
          <DropdownRadioItem value='name'>Sort by name</DropdownRadioItem>
          <DropdownRadioItem value='date'>Sort by date</DropdownRadioItem>
        </DropdownRadioGroup>
      </DropdownContent>
    </Dropdown>
  );
}

export function DropdownOverflow() {
  return (
    <Dropdown trigger='overflow'>
      <DropdownTrigger aria-label='Row actions' />
      <DropdownContent>
        <DropdownItem>View details</DropdownItem>
        <DropdownItem>Download</DropdownItem>
        <DropdownItem>Delete</DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}

export function DropdownSelectSingle() {
  const id = useId();

  return (
    <div className='flex w-full max-w-xs flex-col gap-2'>
      <Label htmlFor={id}>State</Label>
      <Dropdown
        trigger='select'
        id={id}
        name='state'
        placeholder='Select a state'
        options={STATES}
        helpText='Choose where you live.'
      />
    </div>
  );
}

export function DropdownSelectMultiple() {
  return (
    <div className='w-full max-w-sm'>
      <Dropdown
        trigger='select'
        type='multiple'
        aria-label='States'
        placeholder='Select states'
        options={STATES}
        defaultValue={['delhi', 'kerala']}
        helpText='You can pick more than one.'
      />
    </div>
  );
}

export function DropdownSelectSizes() {
  return (
    <div className='flex w-full max-w-xs flex-col gap-4'>
      <Dropdown
        trigger='select'
        size='s'
        aria-label='State, small'
        icon={<MapPin />}
        options={STATES}
      />
      <Dropdown
        trigger='select'
        size='m'
        aria-label='State, medium'
        icon={<MapPin />}
        options={STATES}
      />
      <Dropdown
        trigger='select'
        size='l'
        aria-label='State, large'
        icon={<MapPin />}
        options={STATES}
      />
    </div>
  );
}

export function DropdownSelectStates() {
  return (
    <div className='flex w-full max-w-xs flex-col gap-4'>
      <Dropdown trigger='select' aria-label='Default' options={STATES} helpText='Helper text' />
      <Dropdown
        trigger='select'
        aria-label='Error'
        status='error'
        options={STATES}
        helpText='Please select a state.'
      />
      <Dropdown
        trigger='select'
        aria-label='Success'
        status='success'
        defaultValue='delhi'
        options={STATES}
        helpText='Looks good.'
      />
      <Dropdown
        trigger='select'
        aria-label='Warning'
        status='warning'
        options={STATES}
        helpText='Check your selection.'
      />
      <Dropdown trigger='select' aria-label='Disabled' disabled options={STATES} />
    </div>
  );
}

export function DropdownSelectControlled() {
  const [value, setValue] = useState('kerala');

  return (
    <div className='flex w-full max-w-xs flex-col gap-2'>
      <Dropdown
        trigger='select'
        aria-label='State'
        icon={<Globe />}
        options={STATES}
        value={value}
        onValueChange={setValue}
      />
      <Body2 className='text-neutral-600'>
        <User aria-hidden className='mr-1 inline size-4' />
        Selected: {value}
      </Body2>
    </div>
  );
}
