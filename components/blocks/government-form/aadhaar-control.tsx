'use client';

import { ComponentProps, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { InputAadhaar, isValidAadhaar, maskAadhaar } from '@/components/ui/input-aadhaar';

/** Ref that focuses a field when it appears. */
const focusNode = (node: HTMLInputElement | null) => node?.focus();

interface IAadhaarControlProps
  extends Omit<ComponentProps<typeof InputAadhaar>, 'value' | 'onValueChange' | 'onBlur' | 'ref'> {
  value: string;
  onValueChange: (digits: string) => void;
  onBlur: () => void;
}

/** Aadhaar field that hides all but the last four digits once a complete number is entered. */
function AadhaarControl({ value, onValueChange, onBlur, ...props }: IAadhaarControlProps) {
  const [editing, setEditing] = useState(!isValidAadhaar(value));
  const [changing, setChanging] = useState(false);

  const handleBlur = () => {
    if (isValidAadhaar(value)) setEditing(false);
    onBlur();
  };
  const handleChange = () => {
    onValueChange('');
    setChanging(true);
    setEditing(true);
  };

  if (editing) {
    return (
      <InputAadhaar
        {...props}
        ref={changing ? focusNode : undefined}
        value={value}
        onValueChange={onValueChange}
        onBlur={handleBlur}
      />
    );
  }

  return (
    <div className='flex items-center gap-2'>
      <Input {...props} readOnly value={maskAadhaar(value)} />
      <Button
        type='button'
        variant='outline'
        aria-label='Change Aadhaar number'
        className='mobile:min-h-11 shrink-0'
        onClick={handleChange}
      >
        Change
      </Button>
    </div>
  );
}

export { AadhaarControl };
