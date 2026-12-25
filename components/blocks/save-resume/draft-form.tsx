'use client';

import { FormEvent, ReactNode, useEffect, useRef, useState } from 'react';

import {
  type IJourneyProgressProps,
  JourneyProgress,
} from '@/components/blocks/journey-progress/journey-progress';
import { StepAlert } from '@/components/blocks/journey-progress/step-alert';
import { useFocusInvalid } from '@/components/blocks/journey-progress/use-focus-invalid';
import { FlowActions, FlowHeader, FlowShell } from '@/components/blocks/portal-shell/flow-shell';
import { useAction } from '@/components/blocks/portal-shell/use-action';
import { Button } from '@/components/ui/button';
import { DraftBanner, DraftStatus, type TDraftStatus } from '@/components/ui/draft-status';
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from '@/components/ui/modal';
import { Tag } from '@/components/ui/tag';

import type { TStepFrame } from '@/components/blocks/journey-progress/journey-step';
import type { TActionResult } from '@/components/blocks/journey-progress/types';

interface IDraftExpiry {
  /** Such as "Your draft expires in 5 days". */
  message: string;
  /** The last day, already formatted. */
  date: string;
}

interface IDraftFormProps extends TStepFrame {
  title: string;
  /** The fields of this step. */
  children: ReactNode;
  /** Something changed since the last save. Leaving then asks first. */
  dirty: boolean;
  /** Saves the draft now. Return a message if it failed. */
  onSaveDraft: () => TActionResult | Promise<TActionResult>;
  /** Go to the next step. Return a message if saving failed. */
  onContinue: () => TActionResult | Promise<TActionResult>;
  /** Leave the form, after any question about unsaved changes. */
  onLeave: () => void;
  description?: string;
  draftStatus?: TDraftStatus;
  draftTime?: string;
  /** Shows the expiry banner. */
  expiry?: IDraftExpiry;
  /** Steps of the application, shown above the heading. */
  progress?: Pick<IJourneyProgressProps, 'steps' | 'current'>;
  /** Open the unsaved changes dialog at once. */
  defaultLeaveOpen?: boolean;
  /** Moves focus to the heading. Set it when the form replaces another step on the page. */
  focusOnMount?: boolean;
}

/** A form step that shows its draft and asks before unsaved changes are lost. */
function DraftForm({
  title,
  children,
  dirty,
  onSaveDraft,
  onContinue,
  onLeave,
  description,
  draftStatus,
  draftTime,
  expiry,
  progress,
  defaultLeaveOpen = false,
  focusOnMount,
  ...frame
}: IDraftFormProps) {
  const [leaving, setLeaving] = useState(defaultLeaveOpen);
  const backRef = useRef<HTMLButtonElement>(null);
  const leaveConfirmed = useRef(false);
  const next = useAction();
  const save = useAction();
  const { formRef, focusInvalid } = useFocusInvalid();

  // Closing the tab or following a link outside the app: the browser asks in its own words.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      if (!leaveConfirmed.current) event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await next.run(onContinue);
    focusInvalid();
  };
  const handleBack = () => {
    if (dirty) setLeaving(true);
    else onLeave();
  };
  const handleSave = () => void save.run(onSaveDraft);
  const handleLeavingChange = (open: boolean) => {
    if (!save.pending) setLeaving(open);
  };
  const handleSaveAndLeave = async () => {
    if (!(await save.run(onSaveDraft))) return;
    setLeaving(false);
    onLeave();
  };
  const handleLeave = () => {
    // Already answered, so the browser must not ask again.
    leaveConfirmed.current = true;
    setLeaving(false);
    onLeave();
  };
  const handleCloseFocus = (event: Event) => {
    event.preventDefault();
    backRef.current?.focus();
  };

  const saveError = save.error && (
    <StepAlert status='error' title='Could not save the draft'>
      {save.error}
    </StepAlert>
  );

  return (
    <FlowShell {...frame}>
      {progress && <JourneyProgress {...progress} />}
      {draftStatus && <DraftStatus status={draftStatus} time={draftTime} />}
      {expiry && (
        <DraftBanner
          aria-label='Draft expiry'
          title={expiry.message}
          tag={<Tag color='warning'>{expiry.date}</Tag>}
          description='Submit your application before then, or you will have to start again.'
        />
      )}
      <FlowHeader title={title} description={description} focusOnMount={focusOnMount} />
      <form ref={formRef} noValidate className='flex flex-col gap-6' onSubmit={handleSubmit}>
        {children}
        {next.error && (
          <StepAlert status='error' title='We could not save this step'>
            {next.error}
          </StepAlert>
        )}
        {!leaving && saveError}
        <FlowActions>
          <Button type='submit' size='l' loading={next.pending} disabled={save.pending}>
            Continue
          </Button>
          <div className='mobile:flex-col flex gap-3'>
            {expiry && (
              <Button
                type='button'
                size='l'
                variant='outline'
                loading={save.pending}
                onClick={handleSave}
              >
                Save draft
              </Button>
            )}
            <Button
              ref={backRef}
              type='button'
              size='l'
              variant='outline'
              color='neutral'
              disabled={next.pending || save.pending}
              onClick={handleBack}
            >
              Back
            </Button>
          </div>
        </FlowActions>
      </form>
      <Modal open={leaving} onOpenChange={handleLeavingChange}>
        <ModalContent onCloseAutoFocus={handleCloseFocus}>
          <ModalHeader closeLabel='Stay on this page'>
            <ModalTitle>Unsaved changes</ModalTitle>
          </ModalHeader>
          <ModalBody className='flex flex-col gap-3'>
            <ModalDescription>
              If you leave now, changes since your last save will be lost.
            </ModalDescription>
            {saveError}
          </ModalBody>
          <ModalFooter className='mobile:[&>*]:w-full'>
            <Button
              type='button'
              size='l'
              variant='outline'
              color='danger'
              disabled={save.pending}
              onClick={handleLeave}
            >
              Leave without saving
            </Button>
            <Button type='button' size='l' loading={save.pending} onClick={handleSaveAndLeave}>
              Save draft and leave
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </FlowShell>
  );
}

export type { IDraftExpiry, IDraftFormProps };
export { DraftForm };
