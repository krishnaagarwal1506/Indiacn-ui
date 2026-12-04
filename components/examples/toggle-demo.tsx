'use client';

import { Bell } from 'lucide-react';

import {
  Toggle,
  ToggleContent,
  ToggleDescription,
  ToggleField,
  ToggleLabel,
  ToggleList,
  ToggleListItem,
} from '@/components/ui/toggle';

export function ToggleDefault() {
  return (
    <ToggleField>
      <Toggle defaultChecked />
      <ToggleContent>
        <ToggleLabel>SMS notifications</ToggleLabel>
      </ToggleContent>
    </ToggleField>
  );
}

export function ToggleSizes() {
  return (
    <div className='grid gap-4'>
      <ToggleField size='l'>
        <Toggle defaultChecked />
        <ToggleContent>
          <ToggleLabel>Large</ToggleLabel>
        </ToggleContent>
      </ToggleField>
      <ToggleField size='m'>
        <Toggle defaultChecked />
        <ToggleContent>
          <ToggleLabel>Medium</ToggleLabel>
        </ToggleContent>
      </ToggleField>
      <ToggleField size='s'>
        <Toggle defaultChecked />
        <ToggleContent>
          <ToggleLabel>Small</ToggleLabel>
        </ToggleContent>
      </ToggleField>
    </div>
  );
}

export function ToggleVariants() {
  return (
    <div className='grid gap-4'>
      <ToggleField>
        <Toggle defaultChecked />
        <ToggleContent>
          <ToggleLabel required icon={<Bell />}>
            Email alerts
          </ToggleLabel>
          <ToggleDescription>Sent to your registered address.</ToggleDescription>
        </ToggleContent>
      </ToggleField>
      <ToggleField>
        <Toggle />
        <ToggleContent>
          <ToggleLabel required>Accept terms</ToggleLabel>
        </ToggleContent>
      </ToggleField>
      <ToggleField>
        <Toggle defaultChecked />
        <ToggleContent>
          <ToggleLabel>Label only</ToggleLabel>
        </ToggleContent>
      </ToggleField>
      <Toggle aria-label='Control only' defaultChecked />
    </div>
  );
}

export function ToggleStatus() {
  return (
    <div className='grid gap-4'>
      <ToggleField>
        <Toggle defaultChecked />
        <ToggleContent>
          <ToggleLabel>Helper text</ToggleLabel>
          <ToggleDescription>Turn this on to receive weekly updates.</ToggleDescription>
        </ToggleContent>
      </ToggleField>
      <ToggleField>
        <Toggle />
        <ToggleContent>
          <ToggleLabel required>Error text</ToggleLabel>
          <ToggleDescription status='error'>This setting must be turned on.</ToggleDescription>
        </ToggleContent>
      </ToggleField>
      <ToggleField>
        <Toggle defaultChecked />
        <ToggleContent>
          <ToggleLabel>Warning text</ToggleLabel>
          <ToggleDescription status='warning'>Others can see your activity.</ToggleDescription>
        </ToggleContent>
      </ToggleField>
      <ToggleField>
        <Toggle defaultChecked />
        <ToggleContent>
          <ToggleLabel>Success text</ToggleLabel>
          <ToggleDescription status='success'>Your preference was saved.</ToggleDescription>
        </ToggleContent>
      </ToggleField>
      <ToggleField>
        <Toggle defaultChecked />
        <ToggleContent>
          <ToggleLabel>Info text</ToggleLabel>
          <ToggleDescription status='info'>Changes apply to all your devices.</ToggleDescription>
        </ToggleContent>
      </ToggleField>
    </div>
  );
}

export function ToggleListPattern() {
  return (
    <div className='grid max-w-sm gap-6'>
      <ToggleList>
        <ToggleListItem label='Push notifications' toggleProps={{ defaultChecked: true }} />
        <ToggleListItem label='Email digest' />
        <ToggleListItem label='Location access' />
      </ToggleList>
      <ToggleList>
        <ToggleListItem
          rowToggles={false}
          label='Dark theme'
          toggleProps={{ defaultChecked: true }}
        />
        <ToggleListItem rowToggles={false} label='Compact layout' />
      </ToggleList>
    </div>
  );
}

export function ToggleDisabled() {
  return (
    <div className='grid gap-4'>
      <ToggleField disabled>
        <Toggle defaultChecked />
        <ToggleContent>
          <ToggleLabel>Disabled, on</ToggleLabel>
        </ToggleContent>
      </ToggleField>
      <ToggleField disabled>
        <Toggle />
        <ToggleContent>
          <ToggleLabel>Disabled, off</ToggleLabel>
          <ToggleDescription>This setting is managed by your administrator.</ToggleDescription>
        </ToggleContent>
      </ToggleField>
    </div>
  );
}
