'use client';

import { Headset } from 'lucide-react';
import { ReactNode, useState } from 'react';

import { ConsentField } from '@/components/blocks/aadhaar-authentication/consent-field';
import { IdentityForm } from '@/components/blocks/otp-verification/identity-form';
import { FlowHeader } from '@/components/blocks/portal-shell/flow-shell';
import { Button } from '@/components/ui/button';
import { Body2, Label1, Label2 } from '@/components/ui/typography';

import type { IAadhaarOperator } from '@/components/blocks/aadhaar-authentication/types';
import type { TIdentityResult } from '@/components/blocks/otp-verification/types';

interface IOperatorStepProps {
  operator: IAadhaarOperator;
  consentText: ReactNode;
  onProceed: () => void;
  onCancel?: () => void;
  focusOnMount?: boolean;
}

/** Operator-assisted mode: who is helping, and the citizen's consent to that. */
function OperatorStep({
  operator,
  consentText,
  onProceed,
  onCancel,
  focusOnMount,
}: IOperatorStepProps) {
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string>();
  const handleConsent = (checked: boolean) => {
    setConsent(checked);
    setError(undefined);
  };
  const handleValidate = () => {
    const problem = consent ? undefined : 'The citizen must agree before you continue';
    setError(problem);
    return problem;
  };
  const handleSubmit = (): TIdentityResult => {
    onProceed();
    return { ok: true };
  };

  return (
    <>
      <FlowHeader
        title='Operator-assisted authentication'
        description='A VLE operator will carry out this Aadhaar verification for you, with your consent.'
        focusOnMount={focusOnMount}
      />
      <div className='flex items-center gap-3 rounded-lg border border-neutral-200 p-4'>
        <Headset aria-hidden className='text-primary size-6 shrink-0' />
        <div className='flex min-w-0 flex-col gap-1 break-words'>
          <Label2 className='tracking-normal text-neutral-700'>VLE operator</Label2>
          <Label1 className='text-neutral font-semibold'>{operator.name}</Label1>
          <Body2 className='m-0 text-neutral-700'>
            ID: {operator.id}
            {operator.note && ` · ${operator.note}`}
          </Body2>
        </div>
      </div>
      <IdentityForm
        submitLabel='Continue with consent'
        onValidate={handleValidate}
        onSubmit={handleSubmit}
        actions={
          onCancel && (
            <Button type='button' variant='outline' size='l' className='w-full' onClick={onCancel}>
              Cancel
            </Button>
          )
        }
      >
        <ConsentField checked={consent} onCheckedChange={handleConsent} error={error}>
          {consentText}
        </ConsentField>
      </IdentityForm>
    </>
  );
}

export { OperatorStep };
