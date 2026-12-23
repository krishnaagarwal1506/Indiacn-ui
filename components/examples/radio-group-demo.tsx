'use client';

import { Bell } from 'lucide-react';
import { useState } from 'react';

import {
  RadioGroup,
  RadioGroupContent,
  RadioGroupDescription,
  RadioGroupField,
  RadioGroupItem,
  RadioGroupLabel,
} from '@/components/ui/radio-group';
import { Body3 } from '@/components/ui/typography';

export function RadioGroupDefault() {
  return (
    <RadioGroup aria-label='Language' defaultValue='hindi'>
      <RadioGroupField>
        <RadioGroupItem value='hindi' />
        <RadioGroupContent>
          <RadioGroupLabel>हिन्दी</RadioGroupLabel>
        </RadioGroupContent>
      </RadioGroupField>
      <RadioGroupField>
        <RadioGroupItem value='english' />
        <RadioGroupContent>
          <RadioGroupLabel>English</RadioGroupLabel>
        </RadioGroupContent>
      </RadioGroupField>
      <RadioGroupField>
        <RadioGroupItem value='tamil' />
        <RadioGroupContent>
          <RadioGroupLabel>தமிழ்</RadioGroupLabel>
        </RadioGroupContent>
      </RadioGroupField>
    </RadioGroup>
  );
}

export function RadioGroupSizes() {
  return (
    <div className='grid gap-4'>
      {(['l', 'm', 's'] as const).map(size => (
        <RadioGroup key={size} aria-label={`Size ${size}`} size={size} defaultValue='a'>
          <RadioGroupField>
            <RadioGroupItem value='a' />
            <RadioGroupContent>
              <RadioGroupLabel required icon={<Bell />}>
                {size === 'l' ? 'Large' : size === 'm' ? 'Medium' : 'Small'}
              </RadioGroupLabel>
              <RadioGroupDescription>Description</RadioGroupDescription>
            </RadioGroupContent>
          </RadioGroupField>
        </RadioGroup>
      ))}
    </div>
  );
}

export function RadioGroupStates() {
  return (
    <div className='grid gap-4'>
      <RadioGroup aria-label='Unchecked'>
        <RadioGroupField>
          <RadioGroupItem value='unchecked' />
          <RadioGroupContent>
            <RadioGroupLabel>Unchecked</RadioGroupLabel>
          </RadioGroupContent>
        </RadioGroupField>
      </RadioGroup>
      <RadioGroup aria-label='Checked' defaultValue='checked'>
        <RadioGroupField>
          <RadioGroupItem value='checked' />
          <RadioGroupContent>
            <RadioGroupLabel>Checked</RadioGroupLabel>
          </RadioGroupContent>
        </RadioGroupField>
      </RadioGroup>
      <RadioGroup aria-label='Error' error>
        <RadioGroupField>
          <RadioGroupItem value='error' />
          <RadioGroupContent>
            <RadioGroupLabel required>Error</RadioGroupLabel>
            <RadioGroupDescription status='error'>
              Choose an option to continue.
            </RadioGroupDescription>
          </RadioGroupContent>
        </RadioGroupField>
      </RadioGroup>
      <RadioGroup aria-label='Disabled' disabled>
        <RadioGroupField>
          <RadioGroupItem value='disabled' />
          <RadioGroupContent>
            <RadioGroupLabel>Disabled</RadioGroupLabel>
          </RadioGroupContent>
        </RadioGroupField>
      </RadioGroup>
      <RadioGroup aria-label='Disabled checked' disabled defaultValue='disabled-checked'>
        <RadioGroupField>
          <RadioGroupItem value='disabled-checked' />
          <RadioGroupContent>
            <RadioGroupLabel>Disabled checked</RadioGroupLabel>
          </RadioGroupContent>
        </RadioGroupField>
      </RadioGroup>
    </div>
  );
}

export function RadioGroupDisabled() {
  return (
    <RadioGroup aria-label='Applicant' defaultValue='self'>
      <RadioGroupField>
        <RadioGroupItem value='self' />
        <RadioGroupContent>
          <RadioGroupLabel>Applying for myself</RadioGroupLabel>
        </RadioGroupContent>
      </RadioGroupField>
      <RadioGroupField>
        <RadioGroupItem value='other' />
        <RadioGroupContent>
          <RadioGroupLabel>Applying on behalf of someone</RadioGroupLabel>
        </RadioGroupContent>
      </RadioGroupField>
      <RadioGroupField disabled>
        <RadioGroupItem value='agent' />
        <RadioGroupContent>
          <RadioGroupLabel>Applying as an agent (unavailable)</RadioGroupLabel>
        </RadioGroupContent>
      </RadioGroupField>
    </RadioGroup>
  );
}

export function RadioGroupHorizontal() {
  return (
    <RadioGroup aria-label='Consent' defaultValue='yes' orientation='horizontal' className='gap-6'>
      <RadioGroupField className='w-auto'>
        <RadioGroupItem value='yes' />
        <RadioGroupContent>
          <RadioGroupLabel>Yes</RadioGroupLabel>
        </RadioGroupContent>
      </RadioGroupField>
      <RadioGroupField className='w-auto'>
        <RadioGroupItem value='no' />
        <RadioGroupContent>
          <RadioGroupLabel>No</RadioGroupLabel>
        </RadioGroupContent>
      </RadioGroupField>
    </RadioGroup>
  );
}

export function RadioGroupVariants() {
  return (
    <div className='grid gap-4'>
      <RadioGroup aria-label='Full' defaultValue='full'>
        <RadioGroupField>
          <RadioGroupItem value='full' />
          <RadioGroupContent>
            <RadioGroupLabel required icon={<Bell />}>
              Email notifications
            </RadioGroupLabel>
            <RadioGroupDescription>Sent to your registered address.</RadioGroupDescription>
          </RadioGroupContent>
        </RadioGroupField>
      </RadioGroup>
      <RadioGroup aria-label='Required' defaultValue='required'>
        <RadioGroupField>
          <RadioGroupItem value='required' />
          <RadioGroupContent>
            <RadioGroupLabel required>Accept terms</RadioGroupLabel>
          </RadioGroupContent>
        </RadioGroupField>
      </RadioGroup>
      <RadioGroup aria-label='Label only' defaultValue='label'>
        <RadioGroupField>
          <RadioGroupItem value='label' />
          <RadioGroupContent>
            <RadioGroupLabel>Label only</RadioGroupLabel>
          </RadioGroupContent>
        </RadioGroupField>
      </RadioGroup>
      <RadioGroup aria-label='Control only' defaultValue='control'>
        <RadioGroupItem value='control' aria-label='Control only' />
      </RadioGroup>
    </div>
  );
}

export function RadioGroupDescriptions() {
  return (
    <RadioGroup aria-label='Descriptions' defaultValue='helper' className='gap-4'>
      <RadioGroupField>
        <RadioGroupItem value='helper' />
        <RadioGroupContent>
          <RadioGroupLabel>Helper text</RadioGroupLabel>
          <RadioGroupDescription>Get a weekly summary by email.</RadioGroupDescription>
        </RadioGroupContent>
      </RadioGroupField>
      <RadioGroupField error>
        <RadioGroupItem value='error' />
        <RadioGroupContent>
          <RadioGroupLabel required>Error text</RadioGroupLabel>
          <RadioGroupDescription status='error'>This option is required.</RadioGroupDescription>
        </RadioGroupContent>
      </RadioGroupField>
      <RadioGroupField>
        <RadioGroupItem value='warning' />
        <RadioGroupContent>
          <RadioGroupLabel>Warning text</RadioGroupLabel>
          <RadioGroupDescription status='warning'>
            Others can see your activity.
          </RadioGroupDescription>
        </RadioGroupContent>
      </RadioGroupField>
      <RadioGroupField>
        <RadioGroupItem value='success' />
        <RadioGroupContent>
          <RadioGroupLabel>Success text</RadioGroupLabel>
          <RadioGroupDescription status='success'>Your preference was saved.</RadioGroupDescription>
        </RadioGroupContent>
      </RadioGroupField>
      <RadioGroupField>
        <RadioGroupItem value='info' />
        <RadioGroupContent>
          <RadioGroupLabel>Info text</RadioGroupLabel>
          <RadioGroupDescription status='info'>
            Changes apply from the next login.
          </RadioGroupDescription>
        </RadioGroupContent>
      </RadioGroupField>
    </RadioGroup>
  );
}

const PLANS = [
  { value: 'basic', label: 'Basic', description: 'Free, up to 5 applications a month.' },
  { value: 'standard', label: 'Standard', description: 'Up to 50 applications a month.' },
  { value: 'premium', label: 'Premium', description: 'Unlimited applications.' },
];

export function RadioGroupControlled() {
  const [plan, setPlan] = useState('standard');

  return (
    <div className='grid gap-3'>
      <RadioGroup aria-label='Plan' value={plan} onValueChange={setPlan}>
        {PLANS.map(item => (
          <RadioGroupField key={item.value}>
            <RadioGroupItem value={item.value} />
            <RadioGroupContent>
              <RadioGroupLabel>{item.label}</RadioGroupLabel>
              <RadioGroupDescription>{item.description}</RadioGroupDescription>
            </RadioGroupContent>
          </RadioGroupField>
        ))}
      </RadioGroup>
      <Body3 className='text-neutral-500'>Selected: {plan}</Body3>
    </div>
  );
}
