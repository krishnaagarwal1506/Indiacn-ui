'use client';

import { Pencil } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { ContactForm } from '@/components/blocks/citizen-profile/contact-form';
import { ProfileCard, ProfileDetails } from '@/components/blocks/citizen-profile/profile-card';
import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { Button } from '@/components/ui/button';

import type { IContactDetails, TActionResult } from '@/components/blocks/citizen-profile/types';

/** 9876543210 as +91 98765 43210. */
const formatMobile = (mobile: string) => `+91 ${mobile.slice(0, 5)} ${mobile.slice(5)}`;

interface IContactCardProps {
  contact: IContactDetails;
  languages: { code: string; label: string }[];
  /** Saves the contact details. Verify a new email or mobile number before you store it. */
  onSave: (contact: IContactDetails) => TActionResult | Promise<TActionResult>;
  defaultEditing?: boolean;
}

/** Email, mobile number and language, with a form to change them. */
function ContactCard({ contact, languages, onSave, defaultEditing = false }: IContactCardProps) {
  const [editing, setEditing] = useState(defaultEditing);
  // False until the person presses a button, so a page that opens in edit mode keeps focus.
  const [moved, setMoved] = useState(false);
  const editRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (moved && !editing) editRef.current?.focus();
  }, [moved, editing]);

  const handleEdit = () => {
    setMoved(true);
    setEditing(true);
  };
  const handleClose = useCallback(() => {
    setMoved(true);
    setEditing(false);
  }, []);

  const language = languages.find(({ code }) => code === contact.language)?.label;

  return (
    <ProfileCard>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <SectionTitle>Personal information</SectionTitle>
        {!editing && (
          <Button
            ref={editRef}
            size='s'
            variant='outline'
            prefixIcon={<Pencil aria-hidden />}
            onClick={handleEdit}
            aria-label='Edit personal information'
            className='mobile:min-h-11'
          >
            Edit
          </Button>
        )}
      </div>
      {editing ? (
        <ContactForm
          contact={contact}
          languages={languages}
          focusOnMount={moved}
          onSave={onSave}
          onClose={handleClose}
        />
      ) : (
        <ProfileDetails
          items={[
            { label: 'Email address', value: contact.email },
            { label: 'Mobile number', value: formatMobile(contact.mobile) },
            { label: 'Language preference', value: language ?? contact.language },
          ]}
        />
      )}
    </ProfileCard>
  );
}

export { ContactCard };
