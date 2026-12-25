'use client';

import { ReactNode, useEffect, useRef, useState } from 'react';

import {
  ConsentDetails,
  ConsentValidity,
} from '@/components/blocks/consent-capture/consent-details';
import { InlineAlert } from '@/components/blocks/consent-capture/inline-alert';
import { CONSENT_FAILED } from '@/components/blocks/consent-capture/utils';
import { FlowActions, FlowHeader, FlowShell } from '@/components/blocks/portal-shell/flow-shell';
import { useAction } from '@/components/blocks/portal-shell/use-action';
import { Button } from '@/components/ui/button';
import { ConsentItem, ConsentList } from '@/components/ui/consent-item';
import { Body2, Label2 } from '@/components/ui/typography';

import type {
  IConsentDetail,
  IConsentShared,
  TActionResult,
  TShellProps,
} from '@/components/blocks/consent-capture/types';

interface IConsentRequestSubItem {
  id: string;
  label: string;
  required?: boolean;
}

interface IConsentRequestItem {
  id: string;
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  /** Consent must be given to continue. Say why in the description or details. */
  required?: boolean;
  /** Parts that can be agreed to one by one. The item itself then has no answer of its own. */
  subItems?: IConsentRequestSubItem[];
  /** Purpose, who gets the data, how long it is kept. */
  details?: IConsentDetail[];
}

interface IConsentCaptureProps extends TShellProps, IConsentShared {
  items: IConsentRequestItem[];
  /** Gets the ids of the ticked items and sub-items. Resolve with a message to show an error. */
  onAllow: (ids: string[]) => TActionResult | Promise<TActionResult>;
  /** Records that consent was refused. */
  onDeny: () => TActionResult | Promise<TActionResult>;
  title?: string;
  /** Who is asking and why, in plain words. */
  description?: ReactNode;
  /** Legal note above the buttons. */
  notes?: ReactNode;
  /** `denied` opens on the "You have not given consent" message. */
  initialStep?: 'request' | 'denied';
}

/** The required items and sub-items that still need a tick. */
const unmetIds = (items: IConsentRequestItem[], selected: string[]) =>
  items.flatMap(({ id, required, subItems = [] }) => {
    if (subItems.length === 0) return required && !selected.includes(id) ? [id] : [];
    const unmet = subItems.filter(sub => sub.required && !selected.includes(sub.id));
    if (unmet.length > 0) return unmet.map(sub => sub.id);
    // A required group with only optional parts needs at least one of them.
    return required && !subItems.some(sub => selected.includes(sub.id)) ? [id] : [];
  });

/**
 * Asks for consent, item by item. Nothing is ticked at the start, and there is no prop to
 * change that. Allow checks the required items; Deny is as easy to reach as Allow.
 */
function ConsentCapture({
  items,
  onAllow,
  onDeny,
  title = 'Please provide your consent to share the following information',
  description,
  scheme,
  validUntil,
  validityNote,
  onEditValidity,
  notes = 'By selecting Allow, you are giving consent to share the items you ticked above.',
  initialStep = 'request',
  ...shell
}: IConsentCaptureProps) {
  const rootRef = useRef<HTMLFieldSetElement>(null);
  const { pending, pendingName, error, setError, run } = useAction({ failure: CONSENT_FAILED });
  const [selected, setSelected] = useState<string[]>([]);
  const [denied, setDenied] = useState(initialStep === 'denied');
  const [missing, setMissing] = useState<string[]>([]);
  // Counts failed attempts, so focus moves again when the same mistake is repeated.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (attempt === 0) return;
    const root = rootRef.current;
    const target =
      root?.querySelector<HTMLElement>('[aria-invalid=true]') ??
      root?.querySelector<HTMLElement>('[role=checkbox]');
    target?.focus();
  }, [attempt]);

  const handleChange = (next: string[]) => {
    setSelected(next);
    setDenied(false);
    setError(undefined);
    setMissing(ids => {
      const unmet = unmetIds(items, next);
      return ids.filter(id => unmet.includes(id));
    });
  };

  const handleAllow = () => {
    if (pending) return;
    setDenied(false);
    const unmet = unmetIds(items, selected);
    setMissing(unmet);
    if (unmet.length > 0 || selected.length === 0) {
      setError(
        unmet.length > 0
          ? 'Tick the items marked as required, or select Deny.'
          : 'Tick at least one item to share, or select Deny.',
      );
      setAttempt(count => count + 1);
      return;
    }
    void run(() => onAllow(selected), 'allow');
  };

  const handleDeny = async () => {
    setMissing([]);
    if (await run(onDeny, 'deny')) {
      setSelected([]);
      setDenied(true);
    }
  };

  const errorFor = (id: string) =>
    missing.includes(id) ? 'You must agree to this to continue.' : undefined;

  return (
    <FlowShell {...shell}>
      <FlowHeader
        title={title}
        description={
          (scheme || description) && (
            <>
              {scheme && (
                <Label2 className='text-primary mb-2 block font-semibold tracking-normal'>
                  {`Scheme: ${scheme}`}
                </Label2>
              )}
              {description}
            </>
          )
        }
      />
      <fieldset ref={rootRef} className='m-0 min-w-0 border-0 p-0'>
        <legend className='sr-only'>Information to share</legend>
        <ConsentList value={selected} onValueChange={handleChange} disabled={pending}>
          {items.map(item => (
            <ConsentItem
              key={item.id}
              value={item.id}
              title={item.title}
              description={item.description}
              icon={item.icon}
              required={item.required}
              error={errorFor(item.id)}
              subItems={
                item.subItems?.length
                  ? item.subItems.map(sub => ({
                      value: sub.id,
                      label: sub.label,
                      required: sub.required,
                      error: errorFor(sub.id),
                    }))
                  : undefined
              }
            >
              {item.details && <ConsentDetails details={item.details} />}
            </ConsentItem>
          ))}
          {validUntil && (
            <ConsentValidity validUntil={validUntil} note={validityNote} onEdit={onEditValidity} />
          )}
        </ConsentList>
      </fieldset>
      {notes && <Body2 className='text-neutral-700'>{notes}</Body2>}
      {denied && (
        <InlineAlert status='warning'>
          You have not given consent. Nothing will be shared and you cannot continue.
        </InlineAlert>
      )}
      {error && <InlineAlert status='error'>{error}</InlineAlert>}
      <FlowActions className='border-t-0 pt-0'>
        <Button
          size='l'
          className='mobile:flex-none flex-1'
          loading={pendingName === 'allow'}
          disabled={pendingName === 'deny'}
          onClick={handleAllow}
        >
          Allow
        </Button>
        <Button
          size='l'
          variant='outline'
          className='mobile:flex-none flex-1'
          loading={pendingName === 'deny'}
          disabled={pendingName === 'allow'}
          onClick={handleDeny}
        >
          Deny
        </Button>
      </FlowActions>
    </FlowShell>
  );
}

export type { IConsentCaptureProps, IConsentRequestItem };
export { ConsentCapture };
