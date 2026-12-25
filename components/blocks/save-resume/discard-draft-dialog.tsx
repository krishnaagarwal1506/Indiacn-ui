'use client';

import { ReactElement, useState } from 'react';

import { StepAlert } from '@/components/blocks/journey-progress/step-alert';
import { useAction } from '@/components/blocks/portal-shell/use-action';
import { Button } from '@/components/ui/button';
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  ModalTrigger,
} from '@/components/ui/modal';

import type { TActionResult } from '@/components/blocks/journey-progress/types';

interface IDiscardDraftDialogProps {
  /** The button that opens the dialog. */
  children: ReactElement;
  /** Deletes the draft. Return a message if it failed. */
  onDiscard: () => TActionResult | Promise<TActionResult>;
  defaultOpen?: boolean;
}

/** Asks before a draft is deleted. */
function DiscardDraftDialog({
  children,
  onDiscard,
  defaultOpen = false,
}: IDiscardDraftDialogProps) {
  const [open, setOpen] = useState(defaultOpen);
  const { pending, error, run } = useAction();

  const handleOpenChange = (next: boolean) => {
    if (!pending) setOpen(next);
  };
  const handleKeep = () => setOpen(false);
  const handleDiscard = async () => {
    if (await run(onDiscard)) setOpen(false);
  };
  // The button may be gone with the draft. Then the page takes the focus.
  const handleCloseFocus = () => {
    requestAnimationFrame(() => {
      if (document.activeElement === document.body) document.getElementById('main')?.focus();
    });
  };

  return (
    <Modal open={open} onOpenChange={handleOpenChange}>
      <ModalTrigger asChild>{children}</ModalTrigger>
      <ModalContent onCloseAutoFocus={handleCloseFocus}>
        <ModalHeader closeLabel='Keep my draft and close'>
          <ModalTitle>Discard draft?</ModalTitle>
        </ModalHeader>
        <ModalBody className='flex flex-col gap-3'>
          <ModalDescription>
            Your saved progress will be deleted. This cannot be undone.
          </ModalDescription>
          {error && (
            <StepAlert status='error' title='Could not discard the draft'>
              {error}
            </StepAlert>
          )}
        </ModalBody>
        <ModalFooter className='mobile:[&>*]:w-full'>
          <Button type='button' size='l' variant='outline' disabled={pending} onClick={handleKeep}>
            Keep my draft
          </Button>
          <Button type='button' size='l' color='danger' loading={pending} onClick={handleDiscard}>
            Discard and start again
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export { DiscardDraftDialog };
