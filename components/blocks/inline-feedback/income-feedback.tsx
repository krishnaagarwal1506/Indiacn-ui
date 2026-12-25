'use client';

import { IndianRupee } from 'lucide-react';
import { ChangeEvent, FormEvent, useState } from 'react';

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
import { Input } from '@/components/ui/input';

import type { TInlineAnswer } from '@/components/blocks/inline-feedback/types';

const AMOUNT_LENGTH = 10;

/** Digits with at most one decimal point and two digits after it. */
function cleanAmount(input: string) {
  const [rupees, ...paise] = input.replace(/[^\d.]/g, '').split('.');
  const whole = rupees.slice(0, AMOUNT_LENGTH);
  return paise.length > 0 ? `${whole}.${paise.join('').slice(0, 2)}` : whole;
}

interface IIncomeFeedbackProps extends IInlineFrameProps {
  /** Called with the amount in rupees. */
  onSubmit: (amount: number) => TInlineAnswer;
  defaultValue?: number;
  title?: string;
  description?: string;
}

/** Annual income, with a confirmation while the amount is valid. */
function IncomeFeedback({
  onSubmit,
  defaultValue,
  title = 'Enter your annual income',
  description = 'Enter your total annual household income to check if you are eligible.',
  ...frame
}: IIncomeFeedbackProps) {
  const [text, setText] = useState(defaultValue === undefined ? '' : String(defaultValue));
  const [editing, setEditing] = useState(false);
  const [checked, setChecked] = useState(false);
  const { pending, error, run, clearError } = useAction();

  // Paise are allowed while typing, so "2,50,000.00" is not read as 2.5 crore, then dropped.
  const amount = Math.trunc(Number(text));
  const valid = amount > 0;
  const grouped = text && amount.toLocaleString('en-IN');
  const problem = error ?? (checked && !valid ? 'Enter your income in rupees' : undefined);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setText(cleanAmount(event.target.value));
    clearError();
  };
  const handleFocus = () => setEditing(true);
  const handleBlur = () => {
    setEditing(false);
    if (text) setChecked(true);
  };
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setChecked(true);
    if (valid) void run(() => onSubmit(amount));
    else focusInvalid(event.currentTarget);
  };

  return (
    <InlineFrame title={title} description={description} {...frame}>
      <form noValidate onSubmit={handleSubmit} className='flex flex-col gap-6'>
        <FormField
          required
          label='Annual income (₹)'
          status={problem ? 'error' : valid ? 'success' : 'default'}
          helpText={
            <FieldFeedback>
              {problem ??
                (valid
                  ? `Amount format looks correct: ₹${grouped}`
                  : 'Use numbers only, without commas')}
            </FieldFeedback>
          }
        >
          <Input
            inputMode='decimal'
            autoComplete='off'
            prefixIcon={<IndianRupee aria-hidden />}
            // Commas would move the caret while typing, so they appear afterwards.
            value={editing ? text : grouped}
            onChange={handleChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
          />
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

export { IncomeFeedback };
