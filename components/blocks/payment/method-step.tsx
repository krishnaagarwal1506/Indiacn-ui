'use client';

import { ReactNode, useId, useRef, useState } from 'react';

import { ACTIONS } from '@/components/blocks/payment/utils';
import { FlowHeader } from '@/components/blocks/portal-shell/flow-shell';
import { Button } from '@/components/ui/button';
import { InputMessage } from '@/components/ui/input';
import { formatRupees } from '@/components/ui/payment-summary';
import {
  RadioGroup,
  RadioGroupContent,
  RadioGroupDescription,
  RadioGroupField,
  RadioGroupItem,
  RadioGroupLabel,
} from '@/components/ui/radio-group';
import { Tag } from '@/components/ui/tag';

import type { IPaymentMethod } from '@/components/blocks/payment/types';

interface IMethodStepProps {
  amount: number;
  methods: IPaymentMethod[];
  focusOnMount: boolean;
  onPay: (methodId: string) => void;
  onBack: () => void;
  /** Error from the last try. */
  alert: ReactNode;
}

/** Choice of payment method. None is chosen at the start. */
function MethodStep({ amount, methods, focusOnMount, onPay, onBack, alert }: IMethodStepProps) {
  const id = useId();
  const groupRef = useRef<HTMLDivElement>(null);
  const [method, setMethod] = useState('');
  const [invalid, setInvalid] = useState(false);

  const handleMethod = (next: string) => {
    setMethod(next);
    setInvalid(false);
  };
  const handlePay = () => {
    if (method) {
      onPay(method);
      return;
    }
    setInvalid(true);
    groupRef.current?.querySelector<HTMLElement>('[role=radio]')?.focus();
  };

  return (
    <>
      <FlowHeader
        focusOnMount={focusOnMount}
        title='Choose payment method'
        description={`Select how you would like to pay ${formatRupees(amount)}.`}
      />
      <div>
        <RadioGroup
          ref={groupRef}
          required
          aria-label='Payment method'
          aria-describedby={invalid ? `${id}-error` : undefined}
          error={invalid}
          value={method}
          onValueChange={handleMethod}
          className='gap-2'
        >
          {methods.map(({ id: value, label, description, tag }) => (
            <RadioGroupField
              key={value}
              className='has-[[data-state=checked]]:bg-primary-50 has-[[data-state=checked]]:border-primary-300 items-center rounded-md border border-neutral-200 p-4'
            >
              <RadioGroupItem value={value} />
              <RadioGroupContent className='min-w-0'>
                <RadioGroupLabel className='text-base leading-5'>{label}</RadioGroupLabel>
                {description && (
                  <RadioGroupDescription className='[&>svg]:hidden'>
                    {description}
                  </RadioGroupDescription>
                )}
              </RadioGroupContent>
              {tag && <Tag>{tag}</Tag>}
            </RadioGroupField>
          ))}
        </RadioGroup>
        <div id={`${id}-error`} role='alert'>
          {invalid && <InputMessage status='error'>Select a payment method.</InputMessage>}
        </div>
      </div>
      {alert}
      <div className={ACTIONS}>
        <Button size='l' onClick={handlePay}>
          {`Pay ${formatRupees(amount)}`}
        </Button>
        <Button size='l' variant='text' onClick={onBack}>
          Back to summary
        </Button>
      </div>
    </>
  );
}

export { MethodStep };
