'use client';

import { useState } from 'react';

import { FormField } from '@/components/ui/form-field';
import { InputAadhaar, isValidAadhaar, maskAadhaar } from '@/components/ui/input-aadhaar';
import { Body2 } from '@/components/ui/typography';

export function InputAadhaarDefault() {
  return (
    <div className='w-full max-w-[360px]'>
      <FormField label='Aadhaar number' required>
        <InputAadhaar />
      </FormField>
    </div>
  );
}

export function InputAadhaarValidation() {
  const [digits, setDigits] = useState('234567890123');
  const complete = digits.length === 12;
  const invalid = complete && !isValidAadhaar(digits);

  return (
    <div className='w-full max-w-[360px]'>
      <FormField
        label='Aadhaar number'
        status={invalid ? 'error' : 'default'}
        helpText={
          invalid ? 'Check the number: a digit looks wrong.' : 'Twelve digits, as on your card.'
        }
        required
      >
        <InputAadhaar value={digits} onValueChange={setDigits} />
      </FormField>
    </div>
  );
}

export function InputAadhaarMasked() {
  return <Body2>Linked Aadhaar: {maskAadhaar('234567890124')}</Body2>;
}
