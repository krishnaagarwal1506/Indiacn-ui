'use client';

import { Eye } from 'lucide-react';
import { FormEvent, useState } from 'react';

import {
  FieldFeedback,
  type IInlineFrameProps,
  InlineFrame,
} from '@/components/blocks/inline-feedback/inline-frame';
import { focusInvalid } from '@/components/blocks/inline-feedback/utils';
import { FlowActions } from '@/components/blocks/portal-shell/flow-shell';
import { useAction } from '@/components/blocks/portal-shell/use-action';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input, InputActionButton } from '@/components/ui/input';
import { InputAadhaar, isValidAadhaar, maskAadhaar } from '@/components/ui/input-aadhaar';

import type { TInlineAnswer } from '@/components/blocks/inline-feedback/types';

interface IAadhaarFeedbackProps extends IInlineFrameProps {
  /** Called with the twelve digits. Do not store or log them on the page. */
  onSubmit: (aadhaar: string) => TInlineAnswer;
}

/** Aadhaar number with a hint, masked once it is complete and the field loses focus. */
function AadhaarFeedback({ onSubmit, ...frame }: IAadhaarFeedbackProps) {
  const [digits, setDigits] = useState('');
  const [masked, setMasked] = useState(false);
  const [reopened, setReopened] = useState(false);
  const [checked, setChecked] = useState(false);
  const { pending, error, run, clearError } = useAction();

  const valid = isValidAadhaar(digits);
  const problem =
    error ?? (checked && !valid ? 'Enter a valid 12-digit Aadhaar number' : undefined);

  const handleValue = (next: string) => {
    setDigits(next);
    clearError();
  };
  const handleBlur = () => {
    if (!digits) return;
    setChecked(true);
    setMasked(valid);
  };
  const handleEdit = () => {
    setReopened(true);
    setMasked(false);
  };
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setChecked(true);
    if (valid) void run(() => onSubmit(digits));
    else focusInvalid(event.currentTarget);
  };

  return (
    <InlineFrame
      title='Identity verification'
      description='Enter your Aadhaar number to fill in your personal details.'
      {...frame}
    >
      <form noValidate onSubmit={handleSubmit} className='flex flex-col gap-6'>
        <FormField
          required
          label='Aadhaar number'
          status={problem ? 'error' : 'default'}
          helpText={
            <FieldFeedback>
              {problem ?? 'Enter 12 digits. We will fill in your name and address.'}
            </FieldFeedback>
          }
        >
          {masked ? (
            <Input
              readOnly
              value={maskAadhaar(digits)}
              suffix={
                <InputActionButton
                  aria-label='Show and edit Aadhaar number'
                  onClick={handleEdit}
                  className='mobile:size-11 size-8'
                >
                  <Eye aria-hidden />
                </InputActionButton>
              }
            />
          ) : (
            <InputAadhaar
              value={digits}
              onValueChange={handleValue}
              onBlur={handleBlur}
              // Only after the citizen asked to edit, so focus is not lost with the button.
              autoFocus={reopened}
            />
          )}
        </FormField>
        <FlowActions>
          <Button type='submit' loading={pending}>
            Continue
          </Button>
        </FlowActions>
      </form>
    </InlineFrame>
  );
}

export { AadhaarFeedback };
