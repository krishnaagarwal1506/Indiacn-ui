'use client';

import { ChangeEvent, FormEvent, useState } from 'react';

import {
  FieldFeedback,
  type IInlineFrameProps,
  InlineFrame,
} from '@/components/blocks/inline-feedback/inline-frame';
import { focusInvalid } from '@/components/blocks/inline-feedback/utils';
import { FlowActions } from '@/components/blocks/portal-shell/flow-shell';
import { toMobileDigits } from '@/components/blocks/portal-shell/mobile';
import { useAction } from '@/components/blocks/portal-shell/use-action';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';

import type { TInlineAnswer } from '@/components/blocks/inline-feedback/types';

interface IMobileFeedbackProps extends IInlineFrameProps {
  /** Called with the ten digits. Send the OTP here. */
  onSubmit: (mobile: string) => TInlineAnswer;
  defaultValue?: string;
}

/** Mobile number, with an error once the citizen leaves the field. */
function MobileFeedback({ onSubmit, defaultValue = '', ...frame }: IMobileFeedbackProps) {
  const [digits, setDigits] = useState(() => toMobileDigits(defaultValue));
  const [checked, setChecked] = useState(defaultValue !== '');
  const { pending, error, run, clearError } = useAction();

  const valid = /^[6-9]\d{9}$/.test(digits);
  const problem = error ?? (checked && !valid ? 'Enter a valid 10-digit number' : undefined);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setDigits(toMobileDigits(event.target.value));
    clearError();
  };
  const handleBlur = () => {
    if (digits) setChecked(true);
  };
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setChecked(true);
    if (valid) void run(() => onSubmit(digits));
    else focusInvalid(event.currentTarget);
  };

  return (
    <InlineFrame
      title='Enter your mobile number'
      description='We will send an OTP and updates to this number.'
      {...frame}
    >
      <form noValidate onSubmit={handleSubmit} className='flex flex-col gap-6'>
        <FormField
          required
          label='Mobile number'
          status={problem ? 'error' : 'default'}
          helpText={<FieldFeedback>{problem ?? 'Enter 10 digits, without +91'}</FieldFeedback>}
        >
          <Input
            type='tel'
            inputMode='numeric'
            autoComplete='tel-national'
            value={digits}
            onChange={handleChange}
            onBlur={handleBlur}
          />
        </FormField>
        <FlowActions>
          <Button type='submit' loading={pending}>
            Verify
          </Button>
        </FlowActions>
      </form>
    </InlineFrame>
  );
}

export { MobileFeedback };
