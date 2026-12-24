'use client';

import { Check, CircleCheck, Pencil, TriangleAlert } from 'lucide-react';
import { ChangeEvent, FormEvent, ReactNode, useCallback, useEffect, useRef, useState } from 'react';

import {
  DashboardShell,
  FlowActions,
  type IDashboardShellProps,
  PageTitle,
  SectionTitle,
  SubsectionTitle,
} from '@/components/blocks/portal-shell';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Link } from '@/components/ui/link';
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
import { Select } from '@/components/ui/select';
import { Tag } from '@/components/ui/tag';
import {
  Toggle,
  ToggleContent,
  ToggleDescription,
  ToggleField,
  ToggleLabel,
} from '@/components/ui/toggle';
import { Body2, Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/** Return an error to show it to the person. A rejected promise shows a general message. */
type TActionResult = void | { error: string };

interface IContactDetails {
  email: string;
  /** Ten digits, without the country code. */
  mobile: string;
  /** Code of one of `languages`. */
  language: string;
}

interface ILinkedAccount {
  id: string;
  name: string;
  description: string;
  linked: boolean;
  /** Link for a linked account, such as "View in DigiLocker". */
  action?: { label: string; href: string };
}

interface INotificationChannel {
  id: string;
  label: string;
  description: string;
  enabled: boolean;
}

interface ICitizen {
  name: string;
  initials: string;
  photo?: string;
  /** Checks already done, such as "Mobile verified". */
  verifications?: string[];
}

const GENERIC_ERROR = 'Something went wrong. Please try again.';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_PATTERN = /^[6-9]\d{9}$/;

/** Runs an action and gives back the message to show if it failed. */
async function getActionError(action: () => TActionResult | Promise<TActionResult>) {
  try {
    const result = await action();
    return result ? result.error : null;
  } catch {
    return GENERIC_ERROR;
  }
}

/** The digits of a mobile number, without +91 or a leading 0. */
function toMobileDigits(value: string) {
  const digits = value.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

/** 9876543210 as +91 98765 43210. */
const formatMobile = (mobile: string) => `+91 ${mobile.slice(0, 5)} ${mobile.slice(5)}`;

interface IProfileCardProps {
  children: ReactNode;
  className?: string;
}

/** A white box of the profile. */
function ProfileCard({ children, className }: IProfileCardProps) {
  return (
    <section
      className={cn(
        'bg-neutral-0 mobile:p-4 flex flex-col gap-4 rounded-md border border-neutral-200 p-6',
        className,
      )}
    >
      {children}
    </section>
  );
}

/** Error of an action, announced when it appears. */
function ActionError({ message }: { message: string }) {
  return (
    <Alert status='error' type='system' live className='rounded-md px-4'>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}

/** Labels and values, two columns wide. */
function ProfileDetails({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className='mobile:grid-cols-1 m-0 grid grid-cols-2 gap-5'>
      {items.map(({ label, value }) => (
        <div key={label} className='flex min-w-0 flex-col gap-1'>
          <dt>
            <Label2 className='tracking-normal text-neutral-700'>{label}</Label2>
          </dt>
          <dd className='text-neutral m-0 text-base leading-6 break-words'>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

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

interface ILinkedAccountRowProps {
  account: ILinkedAccount;
  onConnect?: (id: string) => TActionResult | Promise<TActionResult>;
}

/** A linked service, or a button to link it. */
function LinkedAccountRow({ account, onConnect }: ILinkedAccountRowProps) {
  const { id, name, description, linked, action } = account;
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConnect = async () => {
    if (!onConnect) return;
    setPending(true);
    setError(null);
    setError(await getActionError(() => onConnect(id)));
    setPending(false);
  };

  return (
    <li className='m-0 flex flex-col gap-3 border-b border-neutral-200 py-4 first:pt-0 last:border-b-0 last:pb-0'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div className='flex min-w-0 flex-[1_1_14rem] flex-col gap-1'>
          <div className='flex flex-wrap items-center gap-2'>
            <SubsectionTitle>{name}</SubsectionTitle>
            <Tag size='s' color={linked ? 'success' : 'warning'}>
              {linked ? <CircleCheck aria-hidden /> : <TriangleAlert aria-hidden />}
              {linked ? 'Linked' : 'Not linked'}
            </Tag>
          </div>
          <Body2 className='m-0 text-neutral-700'>{description}</Body2>
        </div>
        {linked && action && (
          <Link
            href={action.href}
            size='s'
            aria-label={action.label.includes(name) ? undefined : `${action.label} ${name}`}
            className='mobile:min-h-11'
          >
            {action.label}
          </Link>
        )}
        {!linked && onConnect && (
          <Button
            size='s'
            variant='outline'
            loading={pending}
            aria-label={`Connect ${name}`}
            onClick={handleConnect}
            className='mobile:min-h-11'
          >
            Connect
          </Button>
        )}
      </div>
      {error && <ActionError message={error} />}
    </li>
  );
}

interface INotificationRowProps {
  channel: INotificationChannel;
  onChange: (id: string, enabled: boolean) => TActionResult | Promise<TActionResult>;
}

/** Switch for one channel. It goes back if the change could not be saved. */
function NotificationRow({ channel, onChange }: INotificationRowProps) {
  const { id, label, description } = channel;
  const [enabled, setEnabled] = useState(channel.enabled);
  const [error, setError] = useState<string | null>(null);
  const saving = useRef(false);

  const handleChange = async (next: boolean) => {
    // One change at a time. The switch stays enabled, because disabling it would drop focus.
    if (saving.current) return;
    saving.current = true;
    setEnabled(next);
    setError(null);
    const failure = await getActionError(() => onChange(id, next));
    if (failure) {
      setEnabled(!next);
      setError(failure);
    }
    saving.current = false;
  };

  return (
    <li className='m-0 flex flex-col gap-3 border-b border-neutral-200 py-4 first:pt-0 last:border-b-0 last:pb-0'>
      <ToggleField reverse className='mobile:min-h-11 flex w-full justify-between'>
        <Toggle checked={enabled} onCheckedChange={handleChange} />
        <ToggleContent className='min-w-0'>
          <ToggleLabel>{label}</ToggleLabel>
          <ToggleDescription className='break-words'>{description}</ToggleDescription>
        </ToggleContent>
      </ToggleField>
      {error && <ActionError message={error} />}
    </li>
  );
}

interface IDeleteAccountProps {
  /** What deleting does and how long it can be undone. */
  policy: string;
  defaultOpen: boolean;
  onDelete: () => TActionResult | Promise<TActionResult>;
}

/** Delete button behind a confirmation dialog. */
function DeleteAccount({ policy, defaultOpen, onDelete }: IDeleteAccountProps) {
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
  );
}

interface ICitizenProfileProps extends Omit<IDashboardShellProps, 'children' | 'title'> {
  citizen: ICitizen;
  contact: IContactDetails;
  languages: { code: string; label: string }[];
  /** Saves the contact details. Verify a new email or mobile number before you store it. */
  onSave: (contact: IContactDetails) => TActionResult | Promise<TActionResult>;
  /** Details that cannot be changed here. Pass the Aadhaar number masked. */
  identity?: {
    title: string;
    note: string;
    items: { label: string; value: string }[];
    action?: { label: string; href: string };
  };
  linkedAccounts?: ILinkedAccount[];
  /** Starts linking an account. Without it, accounts that are not linked have no button. */
  onConnect?: (id: string) => TActionResult | Promise<TActionResult>;
  notifications?: INotificationChannel[];
  onNotificationChange?: (id: string, enabled: boolean) => TActionResult | Promise<TActionResult>;
  /** What deleting the account does and how long it can be undone, as your policy says. */
  deletePolicy?: string;
  /** Deletes the account. The delete section shows only with this and `deletePolicy`. */
  onDelete?: () => TActionResult | Promise<TActionResult>;
  defaultEditing?: boolean;
  defaultDeleteOpen?: boolean;
}

/** A citizen's details, linked services, notification settings and account deletion. */
function CitizenProfile({
  citizen,
  contact,
  languages,
  onSave,
  identity,
  linkedAccounts,
  onConnect,
  notifications,
  onNotificationChange,
  deletePolicy,
  onDelete,
  defaultEditing = false,
  defaultDeleteOpen = false,
  ...shell
}: ICitizenProfileProps) {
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
    <DashboardShell {...shell}>
      <div className='flex flex-col gap-1'>
        <PageTitle>Profile</PageTitle>
        <Body2 className='m-0 text-neutral-700'>
          Manage your account details, linked services and notifications
        </Body2>
      </div>
      <ProfileCard className='flex-row flex-wrap items-center'>
        <Avatar size='2xl' aria-hidden>
          {citizen.photo && <AvatarImage src={citizen.photo} alt='' />}
          <AvatarFallback>{citizen.initials}</AvatarFallback>
        </Avatar>
        <div className='flex min-w-0 flex-[1_1_12rem] flex-col gap-2'>
          <SectionTitle>{citizen.name}</SectionTitle>
          <div className='flex flex-wrap gap-2'>
            {citizen.verifications?.map(verification => (
              <Tag key={verification} size='s' color='success'>
                <Check aria-hidden />
                {verification}
              </Tag>
            ))}
          </div>
        </div>
      </ProfileCard>
      {identity && (
        <ProfileCard>
          <div className='flex flex-col gap-1'>
            <SectionTitle>{identity.title}</SectionTitle>
            <Body2 className='m-0 text-neutral-700'>{identity.note}</Body2>
          </div>
          <ProfileDetails items={identity.items} />
          {identity.action && (
            <Link href={identity.action.href} external size='s' className='mobile:min-h-11'>
              {identity.action.label}
            </Link>
          )}
        </ProfileCard>
      )}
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
      {linkedAccounts && linkedAccounts.length > 0 && (
        <ProfileCard>
          <SectionTitle>Linked accounts</SectionTitle>
          <ul role='list' className='m-0 list-none p-0'>
            {linkedAccounts.map(account => (
              <LinkedAccountRow key={account.id} account={account} onConnect={onConnect} />
            ))}
          </ul>
        </ProfileCard>
      )}
      {notifications && notifications.length > 0 && onNotificationChange && (
        <ProfileCard>
          <SectionTitle>Notification preferences</SectionTitle>
          <ul role='list' className='m-0 list-none p-0'>
            {notifications.map(channel => (
              <NotificationRow key={channel.id} channel={channel} onChange={onNotificationChange} />
            ))}
          </ul>
        </ProfileCard>
      )}
      {deletePolicy && onDelete && (
        <ProfileCard>
          <div className='flex flex-col gap-1'>
            <SectionTitle>Delete account</SectionTitle>
            <Body2 className='m-0 text-neutral-700'>{deletePolicy}</Body2>
          </div>
          <DeleteAccount
            policy={deletePolicy}
            defaultOpen={defaultDeleteOpen}
            onDelete={onDelete}
          />
        </ProfileCard>
      )}
    </DashboardShell>
  );
}

export type {
  ICitizen,
  ICitizenProfileProps,
  IContactDetails,
  ILinkedAccount,
  INotificationChannel,
};

export { CitizenProfile };
