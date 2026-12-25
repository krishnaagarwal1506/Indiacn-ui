'use client';

import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';

import { ActionError } from '@/components/blocks/citizen-profile/profile-card';
import { getActionError } from '@/components/blocks/citizen-profile/utils';
import { FlowActions } from '@/components/blocks/portal-shell/flow-shell';
import { toMobileDigits } from '@/components/blocks/portal-shell/mobile';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

import type { IContactDetails, TActionResult } from '@/components/blocks/citizen-profile/types';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MOBILE_PATTERN = /^[6-9]\d{9}$/;

interface IContactFormProps {
  contact: IContactDetails;
  languages: { code: string; label: string }[];
  /** Moves focus to the first field when the form appears. */
  focusOnMount: boolean;
  onSave: (contact: IContactDetails) => TActionResult | Promise<TActionResult>;
  onClose: () => void;
}

/** Edits the email address, mobile number and language. */
function ContactForm({ contact, languages, focusOnMount, onSave, onClose }: IContactFormProps) {
  const [email, setEmail] = useState(contact.email);
  const [mobile, setMobile] = useState(contact.mobile);
  const [language, setLanguage] = useState(contact.language);
  const [errors, setErrors] = useState<{ email?: string; mobile?: string }>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const mobileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (focusOnMount) emailRef.current?.focus();
  }, [focusOnMount]);

  const handleEmail = (event: ChangeEvent<HTMLInputElement>) => setEmail(event.target.value);
  const handleMobile = (event: ChangeEvent<HTMLInputElement>) => setMobile(event.target.value);
  const handleLanguage = (event: ChangeEvent<HTMLSelectElement>) => setLanguage(event.target.value);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    const next = { email: email.trim(), mobile: toMobileDigits(mobile), language };
    const found = {
      email: EMAIL_PATTERN.test(next.email)
        ? undefined
        : 'Enter an email address, such as name@example.com',
      mobile: MOBILE_PATTERN.test(next.mobile)
        ? undefined
        : 'Enter a 10-digit mobile number that starts with 6, 7, 8 or 9',
    };
    setErrors(found);
    if (found.email || found.mobile) {
      (found.email ? emailRef : mobileRef).current?.focus();
      return;
    }
    setSaving(true);
    setSaveError(null);
    const error = await getActionError(() => onSave(next));
    setSaving(false);
    if (error) setSaveError(error);
    else onClose();
  };

  return (
    <form noValidate onSubmit={handleSubmit} className='flex flex-col gap-5'>
      <div className='mobile:grid-cols-1 grid grid-cols-2 items-start gap-5'>
        <FormField
          label='Email address'
          required
          status={errors.email ? 'error' : 'default'}
          helpText={errors.email}
        >
          <Input
            ref={emailRef}
            type='email'
            autoComplete='email'
            value={email}
            onChange={handleEmail}
          />
        </FormField>
        <FormField
          label='Mobile number'
          required
          status={errors.mobile ? 'error' : 'default'}
          helpText={errors.mobile}
        >
          <Input
            ref={mobileRef}
            type='tel'
            autoComplete='tel'
            value={mobile}
            onChange={handleMobile}
          />
        </FormField>
        <FormField label='Language preference' helpText='Used across the portal after you save.'>
          <Select value={language} onChange={handleLanguage}>
            {languages.map(({ code, label }) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </Select>
        </FormField>
      </div>
      {saveError && <ActionError message={saveError} />}
      <FlowActions className='pt-5'>
        <Button type='submit' loading={saving} className='mobile:min-h-11'>
          Save changes
        </Button>
        <Button
          type='button'
          variant='outline'
          color='neutral'
          disabled={saving}
          onClick={onClose}
          className='mobile:min-h-11'
        >
          Cancel
        </Button>
      </FlowActions>
    </form>
  );
}

export { ContactForm };
