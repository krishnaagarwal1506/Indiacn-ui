'use client';

import { ReactNode } from 'react';

import {
  Checkbox,
  CheckboxContent,
  CheckboxDescription,
  CheckboxField,
  CheckboxLabel,
} from '@/components/ui/checkbox';

interface IConsentFieldProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  children: ReactNode;
  error?: string;
}

/** Consent checkbox. Never ticked in advance. */
function ConsentField({ checked, onCheckedChange, children, error }: IConsentFieldProps) {
  const handleChange = (next: boolean | 'indeterminate') => onCheckedChange(next === true);

  return (
    <CheckboxField error={Boolean(error)} className='mobile:min-h-11'>
      <Checkbox checked={checked} onCheckedChange={handleChange} />
      <CheckboxContent>
        <CheckboxLabel required className='inline font-normal'>
          {children}{' '}
        </CheckboxLabel>
        {error && <CheckboxDescription status='error'>{error}</CheckboxDescription>}
      </CheckboxContent>
    </CheckboxField>
  );
}

export { ConsentField };
