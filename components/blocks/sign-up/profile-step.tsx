'use client';

import { CircleCheck } from 'lucide-react';
import { ChangeEvent, useState } from 'react';

import { IdentityForm } from '@/components/blocks/otp-verification/identity-form';
import { maskMobile } from '@/components/blocks/otp-verification/utils';
import { FlowHeader } from '@/components/blocks/portal-shell/flow-shell';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

import type { TIdentityResult } from '@/components/blocks/otp-verification/types';
import type { ISignUpProfile } from '@/components/blocks/sign-up/types';

/** What is wrong with a profile, by field. */
function checkProfile(
  { name, email, category }: ISignUpProfile,
  hasCategories: boolean,
): Partial<ISignUpProfile> {
  return {
    name: name.trim() ? undefined : 'Enter your full name',
    email:
      !email.trim() || /^\S+@\S+\.\S+$/.test(email.trim())
        ? undefined
        : 'Enter an email address like name@example.com',
    category: !hasCategories || category ? undefined : 'Choose a category',
  };
}

interface IProfileStepProps {
  profile: ISignUpProfile;
  onProfileChange: (profile: ISignUpProfile) => void;
  onContinue: () => void;
  mobile: string;
  categories?: { value: string; label: string }[];
  focusOnMount?: boolean;
}

/** Name, email and category. */
function ProfileStep({
  profile,
  onProfileChange,
  onContinue,
  mobile,
  categories,
  focusOnMount,
}: IProfileStepProps) {
  const [errors, setErrors] = useState<Partial<ISignUpProfile>>({});
  const hasCategories = categories !== undefined && categories.length > 0;

  const handleField = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    onProfileChange({ ...profile, [name]: value });
    setErrors(current => ({ ...current, [name]: undefined }));
  };
  const handleValidate = () => {
    const next = checkProfile(profile, hasCategories);
    setErrors(next);
    return next.name ?? next.email ?? next.category;
  };
  const handleSubmit = (): TIdentityResult => {
    onContinue();
    return { ok: true };
  };

  return (
    <>
      <FlowHeader title='Complete your profile' focusOnMount={focusOnMount} />
      <IdentityForm submitLabel='Continue' onValidate={handleValidate} onSubmit={handleSubmit}>
        {mobile && (
          <div className='text-neutral flex items-center gap-2 text-sm'>
            <CircleCheck aria-hidden className='text-success-icon size-5 shrink-0' />
            <div>Mobile number {maskMobile(mobile)} is verified</div>
          </div>
        )}
        <FormField
          label='Full name'
          size='l'
          required
          status={errors.name ? 'error' : 'default'}
          helpText={errors.name}
        >
          <Input
            name='name'
            autoComplete='name'
            placeholder='Enter your full name'
            value={profile.name}
            onChange={handleField}
          />
        </FormField>
        <FormField
          label='Email address'
          size='l'
          optional
          status={errors.email ? 'error' : 'default'}
          helpText={errors.email}
        >
          <Input
            type='email'
            name='email'
            autoComplete='email'
            placeholder='name@example.com'
            value={profile.email}
            onChange={handleField}
          />
        </FormField>
        {hasCategories && (
          <FormField
            label='Category'
            required
            helpText={errors.category}
            status={errors.category ? 'error' : 'default'}
          >
            {control => (
              <Select
                {...control}
                size='l'
                status={errors.category ? 'error' : 'default'}
                name='category'
                placeholder='Choose a category'
                value={profile.category}
                onChange={handleField}
              >
                {categories.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            )}
          </FormField>
        )}
      </IdentityForm>
    </>
  );
}

export { ProfileStep };
