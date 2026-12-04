'use client';

import { Bell } from 'lucide-react';
import { useCallback, useState } from 'react';

import {
  Checkbox,
  CheckboxContent,
  CheckboxDescription,
  CheckboxField,
  CheckboxGroup,
  CheckboxLabel,
} from '@/components/ui/checkbox';
import { Body3 } from '@/components/ui/typography';

export function CheckboxDefault() {
  return (
    <CheckboxField>
      <Checkbox defaultChecked />
      <CheckboxContent>
        <CheckboxLabel>Accept terms and conditions</CheckboxLabel>
      </CheckboxContent>
    </CheckboxField>
  );
}

export function CheckboxSizes() {
  return (
    <div className='grid gap-4'>
      <CheckboxField size='l'>
        <Checkbox defaultChecked />
        <CheckboxContent>
          <CheckboxLabel required icon={<Bell />}>
            Large
          </CheckboxLabel>
          <CheckboxDescription>Description</CheckboxDescription>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField size='m'>
        <Checkbox defaultChecked />
        <CheckboxContent>
          <CheckboxLabel required icon={<Bell />}>
            Medium
          </CheckboxLabel>
          <CheckboxDescription>Description</CheckboxDescription>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField size='s'>
        <Checkbox defaultChecked />
        <CheckboxContent>
          <CheckboxLabel required icon={<Bell />}>
            Small
          </CheckboxLabel>
          <CheckboxDescription>Description</CheckboxDescription>
        </CheckboxContent>
      </CheckboxField>
    </div>
  );
}

export function CheckboxStates() {
  return (
    <div className='grid gap-4'>
      <CheckboxField>
        <Checkbox />
        <CheckboxContent>
          <CheckboxLabel>Unchecked</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField>
        <Checkbox defaultChecked />
        <CheckboxContent>
          <CheckboxLabel>Checked</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField>
        <Checkbox checked='indeterminate' />
        <CheckboxContent>
          <CheckboxLabel>Indeterminate</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField error>
        <Checkbox />
        <CheckboxContent>
          <CheckboxLabel required>Error</CheckboxLabel>
          <CheckboxDescription status='error'>You must accept to continue.</CheckboxDescription>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField disabled>
        <Checkbox />
        <CheckboxContent>
          <CheckboxLabel>Disabled</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField disabled>
        <Checkbox defaultChecked />
        <CheckboxContent>
          <CheckboxLabel>Disabled checked</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField disabled>
        <Checkbox checked='indeterminate' />
        <CheckboxContent>
          <CheckboxLabel>Disabled indeterminate</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>
    </div>
  );
}

export function CheckboxVariants() {
  return (
    <div className='grid gap-4'>
      <CheckboxField>
        <Checkbox defaultChecked />
        <CheckboxContent>
          <CheckboxLabel required icon={<Bell />}>
            Email notifications
          </CheckboxLabel>
          <CheckboxDescription>Sent to your registered address.</CheckboxDescription>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField>
        <Checkbox />
        <CheckboxContent>
          <CheckboxLabel required>Accept terms</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField reverse>
        <Checkbox defaultChecked />
        <CheckboxContent>
          <CheckboxLabel>Control after the text</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField>
        <Checkbox defaultChecked />
        <CheckboxContent>
          <CheckboxLabel>Label only</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>
      <Checkbox aria-label='Control only' defaultChecked />
    </div>
  );
}

export function CheckboxDescriptions() {
  return (
    <div className='grid gap-4'>
      <CheckboxField>
        <Checkbox defaultChecked />
        <CheckboxContent>
          <CheckboxLabel>Helper text</CheckboxLabel>
          <CheckboxDescription>Get a weekly summary by email.</CheckboxDescription>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField error>
        <Checkbox />
        <CheckboxContent>
          <CheckboxLabel required>Error text</CheckboxLabel>
          <CheckboxDescription status='error'>This option is required.</CheckboxDescription>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField>
        <Checkbox defaultChecked />
        <CheckboxContent>
          <CheckboxLabel>Warning text</CheckboxLabel>
          <CheckboxDescription status='warning'>Others can see your activity.</CheckboxDescription>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField>
        <Checkbox defaultChecked />
        <CheckboxContent>
          <CheckboxLabel>Success text</CheckboxLabel>
          <CheckboxDescription status='success'>Your preference was saved.</CheckboxDescription>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxField>
        <Checkbox defaultChecked />
        <CheckboxContent>
          <CheckboxLabel>Info text</CheckboxLabel>
          <CheckboxDescription status='info'>
            Changes apply from the next login.
          </CheckboxDescription>
        </CheckboxContent>
      </CheckboxField>
    </div>
  );
}

const DOCUMENTS = ['Aadhaar', 'PAN card', 'Driving licence'];

export function CheckboxGroupExample() {
  const [selected, setSelected] = useState<string[]>(['Aadhaar']);

  return (
    <div className='grid gap-3'>
      <CheckboxGroup aria-label='Documents' value={selected} onValueChange={setSelected}>
        {DOCUMENTS.map(document => (
          <CheckboxField key={document}>
            <Checkbox value={document} />
            <CheckboxContent>
              <CheckboxLabel>{document}</CheckboxLabel>
            </CheckboxContent>
          </CheckboxField>
        ))}
      </CheckboxGroup>
      <Body3 className='text-neutral-500'>
        {selected.length} document{selected.length === 1 ? '' : 's'} selected
      </Body3>
    </div>
  );
}

const CHANNELS = ['Email notifications', 'Push notifications'];

export function CheckboxParentChild() {
  const [selected, setSelected] = useState<string[]>(['Email notifications']);

  const allSelected = selected.length === CHANNELS.length;
  const parentChecked = allSelected ? true : selected.length === 0 ? false : 'indeterminate';

  const handleParentChange = useCallback(
    (checked: boolean | 'indeterminate') => setSelected(checked === true ? CHANNELS : []),
    [],
  );

  return (
    <div className='grid gap-3'>
      <CheckboxField>
        <Checkbox checked={parentChecked} onCheckedChange={handleParentChange} />
        <CheckboxContent>
          <CheckboxLabel>All notifications</CheckboxLabel>
        </CheckboxContent>
      </CheckboxField>
      <CheckboxGroup
        aria-label='Notification channels'
        className='pl-7'
        value={selected}
        onValueChange={setSelected}
      >
        {CHANNELS.map(channel => (
          <CheckboxField key={channel}>
            <Checkbox value={channel} />
            <CheckboxContent>
              <CheckboxLabel>{channel}</CheckboxLabel>
            </CheckboxContent>
          </CheckboxField>
        ))}
      </CheckboxGroup>
    </div>
  );
}
