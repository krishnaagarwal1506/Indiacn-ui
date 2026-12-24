'use client';

import {
  ComponentProps,
  FormEvent,
  ReactElement,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  type IJourneyProgressProps,
  JourneyProgress,
  StepAlert,
  type TActionResult,
  type TStepFrame,
  useFocusInvalid,
  useStepAction,
} from '@/components/blocks/journey-progress';
import {
  FlowActions,
  FlowHeader,
  FlowShell,
  PortalShell,
  SectionTitle,
} from '@/components/blocks/portal-shell';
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
  ModalTrigger,
} from '@/components/ui/modal';
import {
  StatusPipeline,
  StatusPipelineStep,
  type TStatusPipelineStatus,
} from '@/components/ui/status-pipeline';
import { Tag } from '@/components/ui/tag';
import { Body2, Label2 } from '@/components/ui/typography';

/*
 * UX4G 3.4 Save and Resume: a banner that offers a saved draft, a page that shows how far it
 * got, and a form that saves itself, warns before the draft expires and guards unsaved changes.
 */

const TIME_FORMAT = new Intl.DateTimeFormat('en-IN', {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

interface IUseAutosaveOptions<TValue> {
  /** The answers. Pass a new object when they change. */
  value: TValue;
  /** Saves the draft. Reject the promise if it failed. */
  onSave: (value: TValue) => void | Promise<void>;
  /** How long to wait after the last change, in milliseconds. */
  delay?: number;
  /** When the draft was last saved, already formatted, to show before the first change. */
  initialTime?: string;
}

interface IAutosave {
  /** For `DraftStatus`. Unset until something was saved. */
  status?: TDraftStatus;
  /** When it was last saved, such as "3:14 pm". */
  time?: string;
}

/**
 * Saves the answers a moment after they stop changing. Returns the state for `DraftForm`, and
 * `save` to save at once. A failed save is tried again at the next change.
 */
function useAutosave<TValue>({
  value,
  onSave,
  delay = 1500,
  initialTime,
}: IUseAutosaveOptions<TValue>) {
  const [draft, setDraft] = useState<IAutosave>(() =>
    initialTime ? { status: 'saved', time: initialTime } : {},
  );
  const [savedValue, setSavedValue] = useState(value);
  const onSaveRef = useRef(onSave);
  const lastRun = useRef(0);
  const dirty = !Object.is(value, savedValue);

  useEffect(() => {
    onSaveRef.current = onSave;
  });

  const save = useCallback(async () => {
    lastRun.current += 1;
    const run = lastRun.current;
    setDraft(current => ({ ...current, status: 'saving' }));

    let saved = true;
    try {
      await onSaveRef.current(value);
    } catch {
      saved = false;
    }

    // A later save has taken over, so its result is the one to show.
    if (run === lastRun.current) {
      if (saved) setSavedValue(() => value);
      setDraft(current =>
        saved
          ? { status: 'saved', time: TIME_FORMAT.format(new Date()) }
          : { ...current, status: 'error' },
      );
    }
    return saved;
  }, [value]);

  useEffect(() => {
    if (!dirty) return;
    const timer = setTimeout(() => void save(), delay);
    return () => clearTimeout(timer);
  }, [dirty, delay, save]);

  return { ...draft, dirty, save };
}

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
  const { pending, error, run } = useStepAction();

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

interface IDraftSummary {
  /** What the draft is for, such as "Income certificate application". */
  title: string;
  /** How far it got, such as "Step 3 of 4: Documents". */
  step: string;
  /** When it was saved, already formatted. */
  lastSaved: string;
}

interface IDraftLandingProps extends ComponentProps<'div'> {
  draft: IDraftSummary;
  /** Where the draft continues. */
  resumeHref: string;
  /** Deletes the draft. Return a message if it failed. The banner goes when it worked. */
  onDiscard: () => TActionResult | Promise<TActionResult>;
  /** The rest of the page, with its `PageTitle`. */
  children: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  /** Open the discard dialog at once. */
  defaultDiscardOpen?: boolean;
}

/** A portal page with a banner that offers to resume or discard a draft. */
function DraftLanding({
  draft,
  resumeHref,
  onDiscard,
  children,
  defaultDiscardOpen,
  ...props
}: IDraftLandingProps) {
  const [discarded, setDiscarded] = useState(false);

  const handleDiscard = async () => {
    const message = await onDiscard();
    if (!message) setDiscarded(true);
    return message;
  };

  return (
    <PortalShell {...props}>
      <div className='flex flex-col gap-6'>
        <div role='status' className='empty:sr-only'>
          {discarded && <DraftStatus status='success'>Draft discarded.</DraftStatus>}
        </div>
        {!discarded && (
          <DraftBanner
            aria-label='Saved draft'
            title={draft.title}
            tag={<Tag color='warning'>{draft.step}</Tag>}
            description={`Last saved: ${draft.lastSaved}`}
            actions={
              <>
                <DiscardDraftDialog defaultOpen={defaultDiscardOpen} onDiscard={handleDiscard}>
                  <Button
                    type='button'
                    variant='text'
                    color='danger'
                    aria-label={`Discard ${draft.title}`}
                    className='mobile:min-h-11'
                  >
                    Discard
                  </Button>
                </DiscardDraftDialog>
                <Button asChild className='mobile:min-h-11'>
                  <a href={resumeHref} aria-label={`Resume ${draft.title}`}>
                    Resume
                  </a>
                </Button>
              </>
            }
          />
        )}
        {children}
      </div>
    </PortalShell>
  );
}

type TSectionStatus = 'completed' | 'incomplete' | 'not-started';

interface IDraftSection {
  title: string;
  status: TSectionStatus;
}

const SECTION_STATUSES: Record<TSectionStatus, { step: TStatusPipelineStatus; label: string }> = {
  completed: { step: 'completed', label: 'Completed' },
  incomplete: { step: 'error', label: 'Information missing' },
  'not-started': { step: 'pending', label: 'Not started' },
};

interface IResumeApplicationProps extends TStepFrame {
  sections: IDraftSection[];
  /** When it was saved, already formatted. */
  lastSaved: string;
  /** Where to continue: the next section, or the first one with missing information. */
  continueHref: string;
  /** Opens the first section, keeping the answers. Used when information is missing. */
  beginningHref: string;
  /** Deletes the draft and starts again. Return a message if it failed. */
  onStartFresh: () => TActionResult | Promise<TActionResult>;
  /** Which application this is and when it was started. */
  description?: string;
}

/** Shows how far a draft got and where to pick it up. */
function ResumeApplication({
  sections,
  lastSaved,
  continueHref,
  beginningHref,
  onStartFresh,
  description,
  ...frame
}: IResumeApplicationProps) {
  const incomplete = sections.some(({ status }) => status === 'incomplete');
  const next = sections.findIndex(({ status }) => status !== 'completed') + 1;

  return (
    <FlowShell {...frame}>
      <FlowHeader
        title='Continue your application?'
        description={incomplete ? 'Some sections have missing information.' : description}
      />
      <section className='flex flex-col gap-4'>
        <SectionTitle>Your progress</SectionTitle>
        <StatusPipeline orientation='vertical' size='s' aria-label='Your progress'>
          {sections.map(({ title, status }) => {
            const { step, label } = SECTION_STATUSES[status];
            return (
              <StatusPipelineStep
                key={title}
                label={title}
                status={step}
                statusLabel={label}
                // The label already says the status to screen readers.
                description={
                  <Label2 aria-hidden className='text-sm leading-5 font-normal'>
                    {label}
                  </Label2>
                }
              />
            );
          })}
        </StatusPipeline>
        <Body2 className='text-neutral-700'>{`Last saved ${lastSaved}`}</Body2>
      </section>
      <FlowActions>
        <Button asChild size='l'>
          <a href={continueHref}>
            {incomplete
              ? 'Go to incomplete section'
              : next > 0
                ? `Continue from step ${next}`
                : 'Review and submit'}
          </a>
        </Button>
        {incomplete ? (
          <Button asChild size='l' variant='outline'>
            <a href={beginningHref}>Continue from beginning</a>
          </Button>
        ) : (
          <DiscardDraftDialog onDiscard={onStartFresh}>
            <Button type='button' size='l' variant='outline'>
              Start fresh
            </Button>
          </DiscardDraftDialog>
        )}
      </FlowActions>
    </FlowShell>
  );
}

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
  const next = useStepAction();
  const save = useStepAction();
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

export type {
  IDraftExpiry,
  IDraftFormProps,
  IDraftLandingProps,
  IDraftSection,
  IDraftSummary,
  IResumeApplicationProps,
  TSectionStatus,
};
export { DraftForm, DraftLanding, ResumeApplication, useAutosave };
