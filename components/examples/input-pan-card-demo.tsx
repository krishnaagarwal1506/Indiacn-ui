'use client';

import { useState } from 'react';

import { FormField } from '@/components/ui/form-field';
import { InputPanCard, isValidPan } from '@/components/ui/input-pan-card';

export function InputPanCardDefault() {
  return (
    <div className='w-full max-w-[360px]'>
      <FormField label='PAN' helpText='Ten characters, as printed on your card.' required>
        <InputPanCard />
      </FormField>
    </div>
  );
}

export function InputPanCardValidation() {
  const [pan, setPan] = useState('ABCDE12345');
  const invalid = pan.length === 10 && !isValidPan(pan);

  return (
    <div className='w-full max-w-[360px]'>
      <FormField
        label='PAN'
        status={invalid ? 'error' : 'default'}
        helpText={
          invalid
            ? 'A PAN is five letters, four digits and a letter.'
            : 'Ten characters, as printed on your card.'
        }
        required
      >
        <InputPanCard value={pan} onValueChange={setPan} />
      </FormField>
    </div>
  );
}
