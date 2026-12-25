'use client';

import { useState } from 'react';

import { ActionError, ProfileCard } from '@/components/blocks/citizen-profile/profile-card';
import { getActionError } from '@/components/blocks/citizen-profile/utils';
import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { Button } from '@/components/ui/button';
import {
  Modal,
  ModalBody,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  ModalTrigger,
} from '@/components/ui/modal';
import { Body2 } from '@/components/ui/typography';

import type { TActionResult } from '@/components/blocks/citizen-profile/types';

interface IDeleteAccountProps {
  /** What deleting the account does and how long it can be undone, as your policy says. */
  policy: string;
  onDelete: () => TActionResult | Promise<TActionResult>;
  defaultOpen?: boolean;
}

/** What deletion means, and a delete button behind a confirmation dialog. */
function DeleteAccount({ policy, defaultOpen = false, onDelete }: IDeleteAccountProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleOpenChange = (next: boolean) => {
    // Closing now would hide whether the account was deleted.
    if (pending) return;
    setOpen(next);
    setError(null);
  };

  const handleDelete = async () => {
    setPending(true);
    setError(null);
    const failure = await getActionError(onDelete);
    setPending(false);
    if (failure) setError(failure);
    else setOpen(false);
  };

  return (
    <ProfileCard>
      <div className='flex flex-col gap-1'>
        <SectionTitle>Delete account</SectionTitle>
        <Body2 className='m-0 text-neutral-700'>{policy}</Body2>
      </div>
      <Modal open={open} onOpenChange={handleOpenChange}>
        <ModalTrigger asChild>
          <Button variant='outline' color='danger' className='mobile:min-h-11 w-fit'>
            Delete my account
          </Button>
        </ModalTrigger>
        <ModalContent centered status='error' backdrop='blur'>
          <ModalHeader>
            <ModalTitle>Delete your account?</ModalTitle>
          </ModalHeader>
          <ModalBody className='flex flex-col gap-3'>
            <ModalDescription>{policy}</ModalDescription>
            {error && <ActionError message={error} />}
          </ModalBody>
          <ModalFooter className='mobile:flex-col mobile:items-stretch'>
            <Button
              color='danger'
              loading={pending}
              onClick={handleDelete}
              className='mobile:min-h-11'
            >
              Delete account
            </Button>
            <ModalClose asChild>
              <Button
                variant='outline'
                color='neutral'
                disabled={pending}
                className='mobile:min-h-11'
              >
                Cancel
              </Button>
            </ModalClose>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </ProfileCard>
  );
}

export { DeleteAccount };
