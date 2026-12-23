'use client';

import { FormField, FormFieldGroup } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

export function FormFieldDefault() {
  return (
    <div className='w-full max-w-[360px]'>
      <FormField label='Full name' helpText='As printed on your Aadhaar card.' required>
        <Input placeholder='Enter full name' autoComplete='name' />
      </FormField>
    </div>
  );
}

export function FormFieldStatuses() {
  return (
    <div className='flex w-full max-w-[360px] flex-col gap-5'>
      <FormField label='PIN code' status='error' helpText='Enter all six digits.'>
        <Input defaultValue='1100' inputMode='numeric' />
      </FormField>
      <FormField label='Mobile number' status='success' helpText='Verified by OTP.'>
        <Input defaultValue='98765 43210' type='tel' />
      </FormField>
      <FormField label='Email address' status='warning' helpText='Another account uses this email.'>
        <Input defaultValue='priya@example.in' type='email' />
      </FormField>
      <FormField label='Application number' disabled>
        <Input defaultValue='DL-2026-004512' />
      </FormField>
    </div>
  );
}

export function FormFieldControls() {
  return (
    <div className='flex w-full max-w-[360px] flex-col gap-5'>
      <FormField label='State' required>
        <Select placeholder='Choose a state'>
          <option value='KA'>Karnataka</option>
          <option value='KL'>Kerala</option>
          <option value='TN'>Tamil Nadu</option>
        </Select>
      </FormField>
      <FormField label='Reason for the request' helpText='One or two sentences.' optional>
        <Textarea />
      </FormField>
    </div>
  );
}

export function FormFieldGroupDemo() {
  return (
    <div className='flex w-full max-w-[360px] flex-col gap-6'>
      <FormFieldGroup
        legend='Date of birth'
        helpText='For example, 15 08 1992.'
        layout='row'
        required
      >
        <FormField label='Day' required>
          <Input placeholder='DD' inputMode='numeric' autoComplete='bday-day' />
        </FormField>
        <FormField label='Month' required>
          <Input placeholder='MM' inputMode='numeric' autoComplete='bday-month' />
        </FormField>
        <FormField label='Year' required>
          <Input placeholder='YYYY' inputMode='numeric' autoComplete='bday-year' />
        </FormField>
      </FormFieldGroup>
      <FormFieldGroup legend='How should we contact you?'>
        <RadioGroup defaultValue='sms' aria-label='How should we contact you?'>
          <div className='flex items-center gap-2'>
            <RadioGroupItem id='contact-sms' value='sms' />
            <Label htmlFor='contact-sms'>SMS</Label>
          </div>
          <div className='flex items-center gap-2'>
            <RadioGroupItem id='contact-email' value='email' />
            <Label htmlFor='contact-email'>Email</Label>
          </div>
        </RadioGroup>
      </FormFieldGroup>
    </div>
  );
}
