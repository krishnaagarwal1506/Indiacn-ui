'use client';

import { Eye, EyeOff, Mail, Search as SearchIcon } from 'lucide-react';
import { ChangeEvent, useCallback, useState } from 'react';

import { Input, InputActionButton, InputActions, InputMessage } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function InputDefault() {
  return (
    <div className='w-full max-w-[360px]'>
      <Label htmlFor='aadhaar' className='mb-2'>
        Aadhaar number
      </Label>
      <Input id='aadhaar' placeholder='XXXX XXXX XXXX' />
      <InputMessage>Twelve digits, as printed on your card.</InputMessage>
    </div>
  );
}

export function InputSizes() {
  return (
    <div className='flex w-full max-w-[360px] flex-col gap-5'>
      <div>
        <Label htmlFor='size-s' className='mb-2'>
          Small — 32px
        </Label>
        <Input id='size-s' size='s' placeholder='Placeholder' />
        <InputMessage size='s'>Helper text</InputMessage>
      </div>
      <div>
        <Label htmlFor='size-m' className='mb-2'>
          Medium — 40px
        </Label>
        <Input id='size-m' size='m' placeholder='Placeholder' />
        <InputMessage size='m'>Helper text</InputMessage>
      </div>
      <div>
        <Label htmlFor='size-l' className='mb-2'>
          Large — 48px
        </Label>
        <Input id='size-l' size='l' placeholder='Placeholder' />
        <InputMessage size='l'>Helper text</InputMessage>
      </div>
      <div>
        <Label htmlFor='size-xl' className='mb-2'>
          Extra large — 56px
        </Label>
        <Input id='size-xl' size='xl' placeholder='Placeholder' />
        <InputMessage size='xl'>Helper text</InputMessage>
      </div>
    </div>
  );
}

export function InputStates() {
  return (
    <div className='flex w-full max-w-[360px] flex-col gap-5'>
      <div>
        <Label htmlFor='st-error' className='mb-2'>
          Error
        </Label>
        <Input id='st-error' state='error' defaultValue='1234' />
        <InputMessage state='error'>Enter all twelve digits.</InputMessage>
      </div>
      <div>
        <Label htmlFor='st-success' className='mb-2'>
          Success
        </Label>
        <Input id='st-success' state='success' defaultValue='2345 6789 0123' />
        <InputMessage state='success'>Verified with UIDAI.</InputMessage>
      </div>
      <div>
        <Label htmlFor='st-warning' className='mb-2'>
          Warning
        </Label>
        <Input id='st-warning' state='warning' defaultValue='2345 6789 0123' />
        <InputMessage state='warning'>This number is already linked to a claim.</InputMessage>
      </div>
      <div>
        <Label htmlFor='st-disabled' className='mb-2'>
          Disabled
        </Label>
        <Input id='st-disabled' disabled defaultValue='Locked after submission' />
      </div>
    </div>
  );
}

export function InputWithIcons() {
  const [value, setValue] = useState('priya@example.in');
  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => setValue(e.target.value),
    [],
  );
  const handleClear = useCallback(() => setValue(''), []);
  const [visible, setVisible] = useState(false);
  const toggleVisible = useCallback(() => setVisible(v => !v), []);

  return (
    <div className='flex w-full max-w-[360px] flex-col gap-5'>
      <Input prefixIcon={<Mail />} placeholder='Email address' />
      <Input
        prefixIcon={<SearchIcon />}
        value={value}
        onChange={handleChange}
        onClear={handleClear}
        placeholder='Clearable'
      />
      <Input
        type={visible ? 'text' : 'password'}
        defaultValue='secret-pass'
        aria-label='Password'
        suffix={
          <InputActions>
            <InputActionButton
              aria-label={visible ? 'Hide password' : 'Show password'}
              onClick={toggleVisible}
            >
              {visible ? <EyeOff /> : <Eye />}
            </InputActionButton>
          </InputActions>
        }
      />
    </div>
  );
}
