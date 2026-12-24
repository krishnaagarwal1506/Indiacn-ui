'use client';

import { CalendarDays, ExternalLink } from 'lucide-react';
import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';

import {
  FlowActions,
  FlowHeader,
  FlowShell,
  type IFlowShellProps,
} from '@/components/blocks/portal-shell';
import { Alert, AlertContent, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Chip, ChipGroup } from '@/components/ui/chip';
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
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableRowHeader,
} from '@/components/ui/table';
import { Tag } from '@/components/ui/tag';
import { Body2, Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 Consent Capture and Data Sharing Consent: ask for consent item by item, show what
 * was agreed with a way to withdraw it, and list past consents. The server must check and
 * store every answer; this block only collects it.
 */

const GENERIC_ERROR = 'Something went wrong. Nothing was changed. Try again.';
const INLINE_ALERT = 'dark:data-[status=warning]:bg-warning-50 rounded-md px-4';

/** Resolve with nothing when it worked, or with the message to show. */
type TActionResult = string | undefined | void;

/** Runs one async action at a time and keeps its pending and error state. */
function useAction() {
  const [pending, setPending] = useState<string>();
  const [error, setError] = useState<string>();
  const busy = useRef(false);

  const run = useCallback(
    async (name: string, action: () => TActionResult | Promise<TActionResult>) => {
      if (busy.current) return false;
      busy.current = true;
      setPending(name);
      setError(undefined);
      try {
        const message = await action();
        if (message) setError(message);
        return !message;
      } catch {
        setError(GENERIC_ERROR);
        return false;
      } finally {
        busy.current = false;
        setPending(undefined);
      }
    },
    [],
  );

  return { pending, error, setError, run };
}

/** A warning or error inside the form box, read out when it appears. */
function InlineAlert({ status, children }: { status: 'warning' | 'error'; children: ReactNode }) {
  return (
    <Alert live type='system' status={status} className={INLINE_ALERT}>
      <AlertContent>
        <AlertDescription>{children}</AlertDescription>
      </AlertContent>
    </Alert>
  );
}

interface IConsentDetail {
  label: string;
  value: ReactNode;
}

/** Purpose, receiver, retention and so on, under an item. */
function ConsentDetails({ details }: { details: IConsentDetail[] }) {
  return (
    <dl className='m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1'>
      {details.map(({ label, value }) => (
        <div key={label} className='col-span-full grid grid-cols-subgrid'>
          <dt>
            <Label2 className='font-normal tracking-normal text-neutral-700'>{label}</Label2>
          </dt>
          <dd className='m-0'>
            <Label2 className='text-neutral tracking-normal'>{value}</Label2>
          </dd>
        </div>
      ))}
    </dl>
  );
}

interface IConsentValidityProps {
  validUntil: ReactNode;
  note?: string;
  onEdit?: () => void;
}

/** The "Consent validity date" row. */
function ConsentValidity({ validUntil, note, onEdit }: IConsentValidityProps) {
  return (
    <ConsentItem
      icon={<CalendarDays />}
      title={note ? `Consent validity date (${note})` : 'Consent validity date'}
      description={validUntil}
      end={
        onEdit && (
          <Button
            size='s'
            variant='text'
            className='mobile:min-h-11'
            aria-label='Edit consent validity date'
            onClick={onEdit}
          >
            Edit
          </Button>
        )
      }
    />
  );
}

type TShellProps = Pick<IFlowShellProps, 'layout' | 'size' | 'aside' | 'header' | 'footer'>;

interface IConsentShared {
  /** Scheme or service the consent is for. */
  scheme?: string;
  /** Date the consent ends, already formatted. */
  validUntil?: ReactNode;
  /** How the date was worked out, such as "Today + 30 days". */
  validityNote?: string;
  /** Shows an Edit button beside the date. Open your own date picker. */
  onEditValidity?: () => void;
}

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

/** The items a citizen must agree to, flattened. */
const requiredIds = (items: IConsentRequestItem[]) =>
  items.flatMap(({ id, required, subItems }) =>
    subItems ? subItems.filter(sub => sub.required).map(sub => sub.id) : required ? [id] : [],
  );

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
  const { pending, error, setError, run } = useAction();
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
    setMissing(ids => ids.filter(id => !next.includes(id)));
  };

  const handleAllow = () => {
    if (pending) return;
    setDenied(false);
    const unmet = requiredIds(items).filter(id => !selected.includes(id));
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
    void run('allow', () => onAllow(selected));
  };

  const handleDeny = async () => {
    setMissing([]);
    if (await run('deny', onDeny)) {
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
        <ConsentList value={selected} onValueChange={handleChange} disabled={Boolean(pending)}>
          {items.map(item => (
            <ConsentItem
              key={item.id}
              value={item.id}
              title={item.title}
              description={item.description}
              icon={item.icon}
              required={item.required}
              error={errorFor(item.id)}
              subItems={item.subItems?.map(sub => ({
                value: sub.id,
                label: sub.label,
                required: sub.required,
                error: errorFor(sub.id),
              }))}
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
          loading={pending === 'allow'}
          disabled={pending === 'deny'}
          onClick={handleAllow}
        >
          Allow
        </Button>
        <Button
          size='l'
          variant='outline'
          className='mobile:flex-none flex-1'
          loading={pending === 'deny'}
          disabled={pending === 'allow'}
          onClick={handleDeny}
        >
          Deny
        </Button>
      </FlowActions>
    </FlowShell>
  );
}

type TConsentStatus =
  | 'active'
  | 'shared'
  | 'partly-shared'
  | 'not-shared'
  | 'withdrawn'
  | 'expired';

const STATUS_TAGS = {
  active: { label: 'Active', color: 'success' },
  shared: { label: 'Shared', color: 'success' },
  'partly-shared': { label: 'Partly shared', color: 'warning' },
  'not-shared': { label: 'Not shared', color: 'neutral' },
  withdrawn: { label: 'Withdrawn', color: 'error' },
  expired: { label: 'Expired', color: 'neutral' },
} as const;

/** The state of a consent, in words as well as colour. */
function ConsentStatus({ status }: { status: TConsentStatus }) {
  const { label, color } = STATUS_TAGS[status];
  return <Tag color={color}>{label}</Tag>;
}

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
  const { pending, error, setError, run } = useAction();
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
    const done = await run('withdraw', () =>
      target === 'all' ? onWithdrawAll?.() : onWithdrawItem?.(target),
    );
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

interface IConsentRecord {
  id: string;
  scheme: string;
  /** Who got the data. */
  recipient: string;
  /** What was shared. */
  data: string;
  /** Already formatted. */
  givenOn: string;
  status: TConsentStatus;
  /** Page of this consent. */
  href?: string;
}

interface IConsentHistoryProps extends TShellProps {
  records: IConsentRecord[];
  title?: string;
  description?: ReactNode;
  backHref?: string;
  /** A PDF of the history, made by your server. */
  downloadHref?: string;
}

const ALL_SCHEMES = 'All';

/** Every consent the citizen has given, with a filter by scheme. */
function ConsentHistory({
  records,
  title = 'Consent history',
  description = 'All your data sharing consents for government schemes.',
  backHref,
  downloadHref,
  size = 'l',
  ...shell
}: IConsentHistoryProps) {
  const [scheme, setScheme] = useState(ALL_SCHEMES);
  const schemes = [ALL_SCHEMES, ...new Set(records.map(record => record.scheme))];
  const shown =
    scheme === ALL_SCHEMES ? records : records.filter(record => record.scheme === scheme);
  const hasLinks = records.some(record => record.href);

  return (
    <FlowShell size={size} {...shell}>
      {backHref && (
        <Link size='s' href={backHref}>
          Back
        </Link>
      )}
      <FlowHeader title={title} description={description} />
      {schemes.length > 2 && (
        <ChipGroup
          type='choice'
          aria-label='Filter by scheme'
          value={scheme}
          onValueChange={setScheme}
        >
          {schemes.map(name => (
            <Chip key={name} value={name}>
              {name}
            </Chip>
          ))}
        </ChipGroup>
      )}
      <Table>
        <TableCaption className='sr-only'>Consents you have given</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Shared with</TableHead>
            <TableHead>Scheme</TableHead>
            <TableHead>Data shared</TableHead>
            <TableHead>Date given</TableHead>
            <TableHead>Status</TableHead>
            {hasLinks && <TableHead>Action</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {shown.map(record => (
            <TableRow key={record.id}>
              <TableRowHeader>{record.recipient}</TableRowHeader>
              <TableCell>{record.scheme}</TableCell>
              <TableCell>{record.data}</TableCell>
              <TableCell className='whitespace-nowrap'>{record.givenOn}</TableCell>
              <TableCell>
                <ConsentStatus status={record.status} />
              </TableCell>
              {hasLinks && (
                <TableCell>
                  {record.href && (
                    <Link
                      size='s'
                      href={record.href}
                      aria-label={`View consent for ${record.recipient}, ${record.scheme}`}
                    >
                      View
                    </Link>
                  )}
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div role='status' className='text-sm text-neutral-700'>
          {`Showing ${shown.length} of ${records.length} consents`}
        </div>
        {downloadHref && (
          <Link size='s' href={downloadHref} download>
            Download consent history (PDF)
          </Link>
        )}
      </div>
    </FlowShell>
  );
}

export type {
  IConsentCaptureProps,
  IConsentDetail,
  IConsentHistoryProps,
  IConsentLogItem,
  IConsentLogProps,
  IConsentRecord,
  IConsentRequestItem,
  TConsentStatus,
};

export { ConsentCapture, ConsentHistory, ConsentLog };
