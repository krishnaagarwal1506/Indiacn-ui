'use client';

import { FormEvent } from 'react';

import { toMobileDigits } from '@/components/blocks/portal-shell/mobile';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';

interface IMobileFieldProps {
  value: string;
  onValueChange: (digits: string) => void;
  error?: string;
}

/** Indian mobile number. Takes `+91`, spaces and a leading 0, and gives back 10 digits. */
function MobileField({ value, onValueChange, error }: IMobileFieldProps) {
  const handleChange = (event: FormEvent<HTMLInputElement>) =>
    onValueChange(toMobileDigits(event.currentTarget.value));

  return (
    <FormField
      label='Mobile number'
      size='l'
      required
      status={error ? 'error' : 'default'}
      helpText={error}
    >
      <Input
        type='tel'
        inputMode='numeric'
        autoComplete='tel-national'
        placeholder='Enter mobile number'
        prefixIcon={<div className='shrink-0 text-neutral-700'>+91</div>}
        value={value}
        onChange={handleChange}
      />
    </FormField>
  );
}

/** What is wrong with a mobile number, or nothing. */
function checkMobile(mobile: string): string | undefined {
  if (!mobile) return 'Enter your mobile number';
  return /^[6-9]\d{9}$/.test(mobile) ? undefined : 'Enter a 10-digit mobile number';
}

export { MobileField, checkMobile };
