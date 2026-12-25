'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

import { FormField } from '@/components/ui/form-field';
import { InputActionButton } from '@/components/ui/input';
import { InputAadhaar } from '@/components/ui/input-aadhaar';
import { cn } from '@/lib/utils';

interface IAadhaarFieldProps {
  value: string;
  onValueChange: (digits: string) => void;
  error?: string;
}

/** Aadhaar number, hidden while the field is not in use unless the person asks to see it. */
function AadhaarField({ value, onValueChange, error }: IAadhaarFieldProps) {
  const [visible, setVisible] = useState(false);
  const toggleVisible = () => setVisible(shown => !shown);

  return (
    <FormField
      label='Aadhaar number'
      size='l'
      required
      status={error ? 'error' : 'default'}
      helpText={error}
    >
      <InputAadhaar
        value={value}
        onValueChange={onValueChange}
        className={cn(!visible && 'not-focus:[-webkit-text-security:disc]')}
        suffix={
          <InputActionButton
            aria-label={visible ? 'Hide Aadhaar number' : 'Show Aadhaar number'}
            onClick={toggleVisible}
            className='mobile:-mr-3 mobile:size-11'
          >
            {visible ? <Eye aria-hidden /> : <EyeOff aria-hidden />}
          </InputActionButton>
        }
      />
    </FormField>
  );
}

export { AadhaarField };
