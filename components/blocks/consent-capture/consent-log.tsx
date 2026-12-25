'use client';

import { ExternalLink } from 'lucide-react';
import { ReactNode, useRef, useState } from 'react';

import {
  ConsentDetails,
  ConsentValidity,
} from '@/components/blocks/consent-capture/consent-details';
import { ConsentStatus } from '@/components/blocks/consent-capture/consent-status';
import { InlineAlert } from '@/components/blocks/consent-capture/inline-alert';
import { INLINE_ALERT } from '@/components/blocks/consent-capture/utils';
import { CONSENT_FAILED } from '@/components/blocks/consent-capture/utils';
import { FlowActions, FlowHeader, FlowShell } from '@/components/blocks/portal-shell/flow-shell';
import { useAction } from '@/components/blocks/portal-shell/use-action';
import { Alert, AlertContent, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { ConsentItem, ConsentList } from '@/components/ui/consent-item';
import { Link } from '@/components/ui/link';
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from '@/components/ui/modal';
import { Body2, Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

import type {
  IConsentDetail,
  IConsentShared,
  TActionResult,
  TConsentStatus,
  TShellProps,
} from '@/components/blocks/consent-capture/types';

interface IConsentLogItem {
  id: string;
  title: string;
  status: TConsentStatus;
  description?: ReactNode;
  icon?: ReactNode;
  subItems?: { id: string; label: string; status: TConsentStatus }[];
  details?: IConsentDetail[];
  /** Marks a consent the service cannot run without, in place of the Withdraw button. */
  required?: boolean;
  /** What stops when this consent is withdrawn. Shown before the citizen confirms. */
  withdrawImpact?: string;
}

interface IConsentLogProps extends TShellProps, IConsentShared {
  items: IConsentLogItem[];
  title?: string;
  description?: ReactNode;
  /** When consent was given, already formatted with the time zone. */
  givenOn?: ReactNode;
  /** Page with every past consent. */
  historyHref?: string;
  /**
   * Withdraws one consent. Adds a Withdraw button to each active or shared item that is not
   * `required`. Update `items` before it resolves; resolve with a message to show an error.
   */
  onWithdrawItem?: (id: string) => TActionResult | Promise<TActionResult>;
  /** Withdraws everything on the page. Adds the "Withdraw consent" button. */
  onWithdrawAll?: () => TActionResult | Promise<TActionResult>;
  /** What stops when everything is withdrawn. */
  withdrawAllImpact?: string;
  /** Text under the buttons of the dialog, such as how to give consent again. */
  withdrawNote?: string;
  onClose?: () => void;
  /** Opens the confirm dialog for this item at the start, or for all of them. */
  initialWithdraw?: 'all' | (string & {});
}

interface IWithdrawButtonProps {
  id: string;
  title: string;
  onSelect: (id: string) => void;
}

/** Withdraw button of one item, named after it. */
function WithdrawButton({ id, title, onSelect }: IWithdrawButtonProps) {
  const handleClick = () => onSelect(id);
  return (
    <Button
      size='s'
      variant='outline'
      className='mobile:min-h-11'
      aria-label={`Withdraw consent for ${title}`}
      onClick={handleClick}
    >
      Withdraw
    </Button>
  );
}

const WITHDRAWABLE: TConsentStatus[] = ['active', 'shared', 'partly-shared'];

/**
 * What the citizen agreed to, with the state of each item, and a way to withdraw one consent
 * or all of them. Withdrawing asks first and says what will stop.
 */
function ConsentLog({
  items,
  title = 'You gave consent to share the following information',
  description,
  scheme,
  givenOn,
  validUntil,
  validityNote,
  onEditValidity,
  historyHref,
  onWithdrawItem,
  onWithdrawAll,
  withdrawAllImpact = 'Nothing more will be shared from now on. The service may stop working.',
  withdrawNote,
  onClose,
  initialWithdraw,
  ...shell
}: IConsentLogProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const withdrawn = useRef(false);
  const { pending, error, setError, run } = useAction({ failure: CONSENT_FAILED });
  // The target outlives the dialog, so its text stays put while it closes.
  const [target, setTarget] = useState<string | undefined>(initialWithdraw);
  const [open, setOpen] = useState(initialWithdraw !== undefined);
  const [notice, setNotice] = useState('');
  const targetItem = items.find(({ id }) => id === target);
  const targetName = target === 'all' ? 'all items' : targetItem?.title;
  const canWithdrawAll =
    onWithdrawAll !== undefined && items.some(({ status }) => WITHDRAWABLE.includes(status));
  const isWithdrawable = ({ required, status }: IConsentLogItem) =>
    onWithdrawItem !== undefined && !required && WITHDRAWABLE.includes(status);

  const handleSelect = (id: string) => {
    setNotice('');
    setError(undefined);
    setTarget(id);
    setOpen(true);
  };
  const handleSelectAll = () => handleSelect('all');
  const handleOpenChange = (next: boolean) => {
    if (!pending) setOpen(next);
  };
  const handleCancel = () => handleOpenChange(false);
  const handleConfirm = async () => {
    if (!target) return;
    const done = await run(() => (target === 'all' ? onWithdrawAll?.() : onWithdrawItem?.(target)));
    if (!done) return;
    withdrawn.current = true;
    setNotice(`Consent withdrawn for ${targetName}.`);
    setOpen(false);
  };
  // The button that opened the dialog is usually gone after a withdrawal.
  const handleCloseFocus = (event: Event) => {
    if (!withdrawn.current) return;
    withdrawn.current = false;
    event.preventDefault();
    rootRef.current?.querySelector('h1')?.focus();
  };

  return (
    <FlowShell {...shell}>
      <div ref={rootRef} className='flex flex-col gap-2'>
        <FlowHeader title={title} description={description} />
        {scheme && (
          <Label2 className='text-primary font-semibold tracking-normal'>{`Scheme: ${scheme}`}</Label2>
        )}
        {givenOn && <Body2 className='text-neutral-700'>Consent given on {givenOn}</Body2>}
        {/* Always on the page, so a screen reader hears the text when it arrives. */}
        <div role='status'>
          {notice && (
            <Alert type='system' status='success' className={cn(INLINE_ALERT, 'mt-2')}>
              <AlertContent>
                <AlertDescription>{notice}</AlertDescription>
              </AlertContent>
            </Alert>
          )}
        </div>
      </div>
      <ConsentList aria-label='Your consents'>
        {items.map(item => (
          <ConsentItem
            key={item.id}
            title={item.title}
            description={item.description}
            icon={item.icon}
            end={<ConsentStatus status={item.status} />}
            subItems={item.subItems?.map(sub => ({
              value: sub.id,
              label: sub.label,
              end: <ConsentStatus status={sub.status} />,
            }))}
          >
            {(item.details || item.required || isWithdrawable(item)) && (
              <div className='flex flex-col items-start gap-3'>
                {item.details && <ConsentDetails details={item.details} />}
                {item.required && (
                  <Label2 className='tracking-normal text-neutral-700'>
                    Required for this service. It cannot be withdrawn here.
                  </Label2>
                )}
                {isWithdrawable(item) && (
                  <WithdrawButton id={item.id} title={item.title} onSelect={handleSelect} />
                )}
              </div>
            )}
          </ConsentItem>
        ))}
        {validUntil && (
          <ConsentValidity validUntil={validUntil} note={validityNote} onEdit={onEditValidity} />
        )}
      </ConsentList>
      {historyHref && (
        <Link size='s' href={historyHref} suffixIcon={<ExternalLink aria-hidden />}>
          View full consent history
        </Link>
      )}
      {(onClose || canWithdrawAll) && (
        <FlowActions className='border-t-0 pt-0'>
          {onClose && (
            <Button size='l' className='mobile:flex-none flex-1' onClick={onClose}>
              Close
            </Button>
          )}
          {canWithdrawAll && (
            <Button
              size='l'
              variant='outline'
              className='mobile:flex-none flex-1'
              onClick={handleSelectAll}
            >
              Withdraw consent
            </Button>
          )}
        </FlowActions>
      )}
      <Modal open={open} onOpenChange={handleOpenChange}>
        <ModalContent onCloseAutoFocus={handleCloseFocus}>
          <ModalHeader showClose={false}>
            <ModalTitle>
              {target === 'all' ? 'Withdraw consent?' : `Withdraw consent for ${targetName}?`}
            </ModalTitle>
            <ModalDescription>
              {(target === 'all' ? withdrawAllImpact : targetItem?.withdrawImpact) ??
                'This data will not be shared from now on.'}
            </ModalDescription>
          </ModalHeader>
          {(error || withdrawNote) && (
            <div className='flex flex-col gap-3 px-4 pt-4'>
              {error && <InlineAlert status='error'>{error}</InlineAlert>}
              {withdrawNote && <Body2 className='text-neutral-700'>{withdrawNote}</Body2>}
            </div>
          )}
          <ModalFooter
            className={cn(
              'mobile:flex-col-reverse mobile:items-stretch border-t-0 p-4',
              (error || withdrawNote) && 'pt-4',
            )}
          >
            <Button
              size='l'
              variant='outline'
              color='neutral'
              disabled={Boolean(pending)}
              onClick={handleCancel}
            >
              Cancel
            </Button>
            <Button size='l' loading={Boolean(pending)} onClick={handleConfirm}>
              Withdraw consent
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </FlowShell>
  );
}

export type { IConsentLogItem, IConsentLogProps };
export { ConsentLog };
