'use client';

import { useCallback, useState } from 'react';

import {
  type IJourneyStepProps,
  JourneyStep,
} from '@/components/blocks/journey-progress/journey-step';
import {
  Checkbox,
  CheckboxContent,
  CheckboxDescription,
  CheckboxField,
  CheckboxLabel,
} from '@/components/ui/checkbox';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { InputPanCard } from '@/components/ui/input-pan-card';
import { Select } from '@/components/ui/select';
import { Body1, Label1 } from '@/components/ui/typography';

import type { IStepError } from '@/components/blocks/journey-progress/types';

const STEPS = ['Eligibility', 'Personal', 'Documents', 'Submit'];
const PURPOSES = ['Education', 'Employment', 'Housing', 'Scholarship'];

/** The format only. `isValidPan` also checks the holder type, which this sample PAN does not have. */
const PAN_FORMAT = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

const IDS = {
  fullName: 'journey-full-name',
  purpose: 'journey-purpose',
  pan: 'journey-pan',
  confirmed: 'journey-confirmed',
};

interface IDetails {
  fullName: string;
  purpose: string;
  pan: string;
  confirmed: boolean;
}

const EMPTY: IDetails = { fullName: '', purpose: '', pan: '', confirmed: false };
const SAVED: IDetails = {
  fullName: 'Ramesh Kumar',
  purpose: 'Education',
  pan: 'ABCDE1234F',
  confirmed: true,
};

/** Checks the submitted fields. */
function findErrors({ fullName, purpose, pan, confirmed }: IDetails): IStepError[] {
  return [
    !fullName && { fieldId: IDS.fullName, message: 'Enter your full name.' },
    !purpose && { fieldId: IDS.purpose, message: 'Select a purpose.' },
    !PAN_FORMAT.test(pan) && {
      fieldId: IDS.pan,
      message: 'Enter a valid 10-character PAN, such as ABCDE1234F.',
    },
    !confirmed && { fieldId: IDS.confirmed, message: 'Confirm that the details match.' },
  ].filter(error => error !== false);
}

interface IDemoProps extends Partial<Pick<IJourneyStepProps, 'layout' | 'aside' | 'resumed'>> {
  saved?: IDetails;
  checked?: boolean;
}

function VerifyDetails({ saved = EMPTY, checked = false, ...props }: IDemoProps) {
  const [errors, setErrors] = useState(() => (checked ? findErrors(saved) : []));
  const messageFor = (id: string) => errors.find(({ fieldId }) => fieldId === id)?.message;

  const handleContinue = useCallback((data: FormData) => {
    setErrors(
      findErrors({
        fullName: String(data.get('fullName') ?? '').trim(),
        purpose: String(data.get('purpose') ?? ''),
        pan: String(data.get('pan') ?? ''),
        confirmed: data.get('confirmed') !== null,
      }),
    );
  }, []);
  const handleBack = useCallback(() => window.history.back(), []);

  const state = (id: string) => ({
    status: messageFor(id) ? ('error' as const) : ('default' as const),
    helpText: messageFor(id),
  });
  const confirmError = messageFor(IDS.confirmed);

  return (
    <JourneyStep
      steps={STEPS}
      current={2}
      title='Verify your details'
      description='Confirm the information below to proceed with your application.'
      errors={errors}
      onContinue={handleContinue}
      onBack={handleBack}
      {...props}
    >
      <FormField required label='Full name (as per Aadhaar)' {...state(IDS.fullName)}>
        <Input
          id={IDS.fullName}
          name='fullName'
          autoComplete='name'
          defaultValue={saved.fullName}
        />
      </FormField>
      <FormField required label='Purpose of the certificate' {...state(IDS.purpose)}>
        <Select
          id={IDS.purpose}
          name='purpose'
          placeholder='Select a purpose'
          defaultValue={saved.purpose}
        >
          {PURPOSES.map(purpose => (
            <option key={purpose}>{purpose}</option>
          ))}
        </Select>
      </FormField>
      <FormField required label='PAN number' {...state(IDS.pan)}>
        <InputPanCard id={IDS.pan} name='pan' defaultValue={saved.pan} />
      </FormField>
      <CheckboxField id={IDS.confirmed} error={Boolean(confirmError)}>
        <Checkbox name='confirmed' defaultChecked={saved.confirmed} />
        <CheckboxContent>
          <CheckboxLabel required>
            I confirm these details match my official documents.
          </CheckboxLabel>
          {confirmError && <CheckboxDescription status='error'>{confirmError}</CheckboxDescription>}
        </CheckboxContent>
      </CheckboxField>
    </JourneyStep>
  );
}

export function JourneyProgressDefault() {
  return <VerifyDetails />;
}

export function JourneyProgressColumn() {
  return (
    <VerifyDetails
      layout='column'
      aside={
        <div className='flex max-w-md flex-col gap-4'>
          <Label1 className='text-3xl leading-9 font-semibold'>Income certificate</Label1>
          <Body1>Your answers are saved after each step, so you can stop and come back.</Body1>
        </div>
      }
    />
  );
}

export function JourneyProgressFull() {
  return <VerifyDetails layout='full' />;
}

export function JourneyProgressError() {
  return <VerifyDetails checked saved={{ ...SAVED, pan: 'ABCDE12345' }} />;
}

export function JourneyProgressResume() {
  return <VerifyDetails resumed saved={SAVED} />;
}
