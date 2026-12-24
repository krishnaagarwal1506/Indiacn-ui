'use client';

import { Check, Lock } from 'lucide-react';
import { ReactNode, useCallback, useId, useRef, useState } from 'react';

import { PageTitle, PortalShell, SectionTitle } from '@/components/blocks/portal-shell';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Checkbox,
  CheckboxContent,
  CheckboxDescription,
  CheckboxField,
  CheckboxLabel,
} from '@/components/ui/checkbox';
import {
  RadioGroup,
  RadioGroupContent,
  RadioGroupDescription,
  RadioGroupField,
  RadioGroupItem,
  RadioGroupLabel,
} from '@/components/ui/radio-group';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tag } from '@/components/ui/tag';
import { Toggle } from '@/components/ui/toggle';
import { Body1, Body2, Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

type TPreferencesTab =
  | 'channels'
  | 'frequency'
  | 'services'
  | 'mandatory'
  | 'whatsapp'
  | 'subscriptions';

const TABS: { id: TPreferencesTab; label: string }[] = [
  { id: 'channels', label: 'Notification channels' },
  { id: 'frequency', label: 'Update frequency' },
  { id: 'services', label: 'Per-service preferences' },
  { id: 'mandatory', label: 'Mandatory notifications' },
  { id: 'whatsapp', label: 'WhatsApp notifications' },
  { id: 'subscriptions', label: 'Manage all subscriptions' },
];

const GENERIC_ERROR = 'Your change was not saved. Please try again.';

interface IPreferenceOption {
  id: string;
  label: string;
  description?: string;
}

interface IPreferenceToggle extends IPreferenceOption {
  enabled: boolean;
}

/** What the person can receive now. The block keeps its own copy and reports each change. */
interface INotificationPreferences {
  /** SMS, email and so on. WhatsApp is separate, because it needs consent. */
  channels: IPreferenceToggle[];
  /** Id of the chosen frequency. */
  frequency: string;
  services: { id: string; label: string; preferences: IPreferenceToggle[] }[];
  /** Optional notification types across every service. */
  subscriptions: IPreferenceToggle[];
  /** Whether the person has consented to WhatsApp. */
  whatsapp: boolean;
}

type TPreferenceChange =
  | { type: 'channel' | 'subscription'; id: string; enabled: boolean }
  | { type: 'service'; serviceId: string; id: string; enabled: boolean }
  | { type: 'frequency'; id: string }
  | { type: 'whatsapp'; enabled: boolean };

/** The list with one switch set. */
const setEnabled = (toggles: IPreferenceToggle[], id: string, enabled: boolean) =>
  toggles.map(toggle => (toggle.id === id ? { ...toggle, enabled } : toggle));

/** The preferences with one change made. */
function applyChange(
  value: INotificationPreferences,
  change: TPreferenceChange,
): INotificationPreferences {
  switch (change.type) {
    case 'channel':
      return { ...value, channels: setEnabled(value.channels, change.id, change.enabled) };
    case 'subscription':
      return {
        ...value,
        subscriptions: setEnabled(value.subscriptions, change.id, change.enabled),
      };
    case 'service':
      return {
        ...value,
        services: value.services.map(service =>
          service.id === change.serviceId
            ? {
                ...service,
                preferences: setEnabled(service.preferences, change.id, change.enabled),
              }
            : service,
        ),
      };
    case 'frequency':
      return { ...value, frequency: change.id };
    case 'whatsapp':
      return { ...value, whatsapp: change.enabled };
  }
}

/** Names the control a change came from, so one control saves once at a time. */
function changeKey(change: TPreferenceChange) {
  if (change.type === 'service') return `service/${change.serviceId}/${change.id}`;
  if (change.type === 'frequency' || change.type === 'whatsapp') return change.type;
  return `${change.type}/${change.id}`;
}

interface IPanelHeadingProps {
  title: string;
  description: string;
  /** Moves focus here when the panel was opened from another one. */
  focusOnMount?: boolean;
}

/** Ref callback that focuses an element as it mounts. */
const focusNode = (node: HTMLElement | null) => node?.focus();

/** Heading and introduction of a panel. */
function PanelHeading({ title, description, focusOnMount = false }: IPanelHeadingProps) {
  return (
    <div className='mb-5 flex flex-col gap-1'>
      <SectionTitle
        ref={focusOnMount ? focusNode : undefined}
        tabIndex={focusOnMount ? -1 : undefined}
        className='outline-none'
      >
        {title}
      </SectionTitle>
      <Body2 className='m-0 text-neutral-700'>{description}</Body2>
    </div>
  );
}

const ROW = 'relative m-0 flex min-h-14 items-center justify-between gap-4 px-0 py-3';
const ROWS = 'm-0 list-none divide-y divide-neutral-200 p-0';

interface IPreferenceRowProps extends IPreferenceOption {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
}

/** One switch with its label and description. The whole row is the target. */
function PreferenceRow({ label, description, enabled, onChange }: IPreferenceRowProps) {
  const id = useId();

  return (
    <li className={ROW}>
      <div className='flex min-w-0 flex-col gap-1'>
        <label
          htmlFor={id}
          className='text-neutral cursor-pointer text-base/6 font-semibold after:absolute after:inset-0'
        >
          {label}
        </label>
        {description && (
          <Body2 id={`${id}-description`} className='m-0 break-words text-neutral-700'>
            {description}
          </Body2>
        )}
      </div>
      <Toggle
        id={id}
        checked={enabled}
        onCheckedChange={onChange}
        aria-describedby={description ? `${id}-description` : undefined}
      />
    </li>
  );
}

/** A notification the person cannot turn off. */
function LockedRow({ label, description }: IPreferenceOption) {
  const id = useId();

  return (
    <li className={ROW}>
      <div className='flex min-w-0 flex-col gap-1'>
        <div className='flex flex-wrap items-center gap-2'>
          <Body1 id={id} className='text-neutral m-0 font-semibold tracking-normal'>
            {label}
          </Body1>
          <Tag size='s' color='neutral'>
            <Lock aria-hidden />
            Always on
          </Tag>
        </div>
        {description && <Body2 className='m-0 text-neutral-700'>{description}</Body2>}
      </div>
      <Toggle checked disabled aria-labelledby={id} />
    </li>
  );
}

interface INotificationPreferencesProps {
  /** Preferences to start with. */
  defaultValue: INotificationPreferences;
  /** Choices for how often updates are sent. */
  frequencies: IPreferenceOption[];
  /** Notifications that stay on. */
  mandatory: IPreferenceOption[];
  /** Number WhatsApp messages would go to. */
  whatsappNumber: string;
  /** What is sent on WhatsApp, shown before the person consents. */
  whatsappContents: string[];
  /**
   * Saves one change. The switch moves at once and goes back if this returns `{ error }` or
   * throws. Store the time and the wording shown when `type` is `whatsapp`: it is a consent.
   */
  onChange?: (
    change: TPreferenceChange,
  ) => void | { error?: string } | Promise<void | { error?: string }>;
  /** Why the mandatory notifications cannot be turned off. */
  mandatoryReason?: string;
  defaultTab?: TPreferencesTab;
  /** Replaces the default portal header. */
  header?: ReactNode;
}

/** Settings page for which notifications a person gets, how, and how often. */
function NotificationPreferences({
  defaultValue,
  frequencies,
  mandatory,
  whatsappNumber,
  whatsappContents,
  onChange,
  mandatoryReason = 'Government policy requires that they stay on.',
  defaultTab = 'channels',
  header,
}: INotificationPreferencesProps) {
  const [value, setValue] = useState(defaultValue);
  const [tab, setTab] = useState<string>(defaultTab);
  const [movedToWhatsapp, setMovedToWhatsapp] = useState(false);
  // Controls with a save in flight.
  const [saving, setSaving] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState(false);
  const consentRef = useRef<HTMLButtonElement>(null);
  const consentErrorId = useId();

  /** Shows a change at once, saves it, and takes only that change back if it fails. */
  const save = async (change: TPreferenceChange, undo: TPreferenceChange) => {
    const key = changeKey(change);
    if (saving.includes(key)) return;
    setSaving(current => [...current, key]);
    setSaved(false);
    setError(null);
    setValue(current => applyChange(current, change));

    let failure: string | undefined;
    try {
      const result = await onChange?.(change);
      if (result) failure = result.error;
    } catch {
      failure = GENERIC_ERROR;
    }

    setSaving(current => current.filter(entry => entry !== key));
    if (failure) {
      setError(failure);
      setValue(current => applyChange(current, undo));
    } else {
      setSaved(true);
    }
  };

  const toggle = (type: 'channel' | 'subscription', id: string, enabled: boolean) => {
    void save({ type, id, enabled }, { type, id, enabled: !enabled });
  };
  const toggleService = (serviceId: string, id: string, enabled: boolean) => {
    const change = { type: 'service', serviceId, id } as const;
    void save({ ...change, enabled }, { ...change, enabled: !enabled });
  };
  const handleFrequency = (id: string) => {
    void save({ type: 'frequency', id }, { type: 'frequency', id: value.frequency });
  };

  const handleTab = useCallback((next: string) => {
    setMovedToWhatsapp(false);
    setTab(next);
  }, []);
  const handleOpenWhatsapp = useCallback(() => {
    setMovedToWhatsapp(true);
    setTab('whatsapp');
  }, []);
  const handleConsent = useCallback((checked: boolean | 'indeterminate') => {
    setConsent(checked === true);
    setConsentError(false);
  }, []);
  const handleEnableWhatsapp = () => {
    if (!consent) {
      setConsentError(true);
      consentRef.current?.focus();
      return;
    }
    // Never pre-ticked: turning WhatsApp off and on again asks for consent again.
    setConsent(false);
    setMovedToWhatsapp(true);
    void save({ type: 'whatsapp', enabled: true }, { type: 'whatsapp', enabled: false });
  };
  const handleWithdraw = () => {
    setMovedToWhatsapp(true);
    void save({ type: 'whatsapp', enabled: false }, { type: 'whatsapp', enabled: true });
  };

  const savingWhatsapp = saving.includes('whatsapp');
  const saveStatus = saving.length > 0 ? 'Saving…' : saved && !error ? 'Changes saved' : '';

  return (
    <PortalShell header={header}>
      <div className='flex flex-col gap-1'>
        <PageTitle>Notification preferences</PageTitle>
        <Body1 className='m-0 text-neutral-700'>
          Control how and when the portal contacts you. Changes are saved automatically.
        </Body1>
        <div role='status' className='min-h-5 text-sm/5 text-neutral-700'>
          {saveStatus}
        </div>
      </div>
      {error && (
        <Alert live status='error' className='mt-3 w-full max-w-full'>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <Tabs
        orientation='vertical'
        variant='pill'
        value={tab}
        onValueChange={handleTab}
        className='mt-4 gap-6 max-lg:flex-col max-lg:items-stretch'
      >
        <TabsList
          aria-label='Notification settings'
          className='bg-neutral-0 w-full shrink-0 rounded-xl border border-neutral-300 p-4 lg:w-72'
        >
          {TABS.map(({ id, label }) => (
            <TabsTrigger key={id} value={id} className='mobile:h-11'>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        <div className='bg-neutral-0 mobile:p-4 min-w-0 flex-1 rounded-xl border border-neutral-300 p-6'>
          <TabsContent value='channels' className='p-0'>
            <PanelHeading
              title='Notification channels'
              description='Choose which channels the portal can use to reach you.'
            />
            <ul role='list' className={ROWS}>
              {value.channels.map(channel => (
                <PreferenceRow
                  key={channel.id}
                  {...channel}
                  onChange={toggle.bind(null, 'channel', channel.id)}
                />
              ))}
              <li className={ROW}>
                <div className='flex min-w-0 flex-col gap-1'>
                  <div className='flex flex-wrap items-center gap-2'>
                    <Body1 className='text-neutral m-0 font-semibold tracking-normal'>
                      WhatsApp
                    </Body1>
                    <Tag size='s' color={value.whatsapp ? 'success' : 'neutral'}>
                      {value.whatsapp ? 'On' : 'Off'}
                    </Tag>
                  </div>
                  <Body2 className='m-0 text-neutral-700'>
                    {value.whatsapp ? whatsappNumber : 'Needs your consent first'}
                  </Body2>
                </div>
                <Button
                  variant='outline'
                  size='s'
                  onClick={handleOpenWhatsapp}
                  aria-label={value.whatsapp ? 'Manage WhatsApp' : 'Set up WhatsApp'}
                  className='mobile:min-h-11 shrink-0'
                >
                  {value.whatsapp ? 'Manage' : 'Set up'}
                </Button>
              </li>
            </ul>
          </TabsContent>

          <TabsContent value='frequency' className='p-0'>
            <PanelHeading
              title='Update frequency'
              description='Decide how often the portal batches and sends your notifications.'
            />
            <RadioGroup
              aria-label='Update frequency'
              value={value.frequency}
              onValueChange={handleFrequency}
              className='gap-1'
            >
              {frequencies.map(({ id, label, description }) => (
                <RadioGroupField key={id} className='min-h-11 py-3'>
                  <RadioGroupItem value={id} />
                  <RadioGroupContent>
                    <RadioGroupLabel>{label}</RadioGroupLabel>
                    {description && <RadioGroupDescription>{description}</RadioGroupDescription>}
                  </RadioGroupContent>
                </RadioGroupField>
              ))}
            </RadioGroup>
          </TabsContent>

          <TabsContent value='services' className='p-0'>
            <PanelHeading
              title='Per-service preferences'
              description='Fine-tune which notifications you receive for each service you use.'
            />
            <Accordion type='single' collapsible defaultValue={value.services[0]?.id}>
              {value.services.map(({ id, label, preferences }) => (
                <AccordionItem key={id} value={id}>
                  <AccordionTrigger className='px-0 text-left text-base/6 font-semibold'>
                    {label}
                  </AccordionTrigger>
                  <AccordionContent className='px-0 pt-0'>
                    <ul role='list' aria-label={`${label} notifications`} className={ROWS}>
                      {preferences.map(preference => (
                        <PreferenceRow
                          key={preference.id}
                          {...preference}
                          onChange={toggleService.bind(null, id, preference.id)}
                        />
                      ))}
                    </ul>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </TabsContent>

          <TabsContent value='mandatory' className='p-0'>
            <PanelHeading
              title='Mandatory notifications'
              description={`These critical alerts keep you informed of legal and time-sensitive actions. ${mandatoryReason}`}
            />
            <ul role='list' className={ROWS}>
              {mandatory.map(option => (
                <LockedRow key={option.id} {...option} />
              ))}
            </ul>
          </TabsContent>

          <TabsContent value='whatsapp' className='p-0'>
            <PanelHeading
              // Remounts when the state flips, so focus follows the button that went away.
              key={value.whatsapp ? 'on' : 'off'}
              focusOnMount={movedToWhatsapp}
              title='WhatsApp notifications'
              description='Receive updates on WhatsApp. This channel is optional and needs your explicit consent.'
            />
            {value.whatsapp && (
              <Alert status='success' className='mb-5 w-full max-w-full shadow-none'>
                <AlertTitle>WhatsApp notifications are on</AlertTitle>
                <AlertDescription>
                  Updates are sent to {whatsappNumber}. You can withdraw your consent at any time.
                </AlertDescription>
              </Alert>
            )}
            <div className='bg-success-50 mb-5 flex flex-col gap-3 rounded-md p-5'>
              <Body1 className='text-neutral m-0 font-semibold tracking-normal'>
                What you will receive on WhatsApp
              </Body1>
              <ul role='list' className='m-0 flex list-none flex-col gap-3 p-0'>
                {whatsappContents.map(content => (
                  <li key={content} className='text-neutral m-0 flex items-start gap-3 text-sm/5'>
                    <Check aria-hidden className='text-success-text size-5 shrink-0' />
                    {content}
                  </li>
                ))}
              </ul>
            </div>
            {value.whatsapp ? (
              <Button
                variant='outline'
                color='danger'
                loading={savingWhatsapp}
                onClick={handleWithdraw}
                className='mobile:min-h-11'
              >
                Withdraw consent
              </Button>
            ) : (
              <div className='flex flex-col items-start gap-5'>
                <CheckboxField error={consentError}>
                  <Checkbox
                    ref={consentRef}
                    checked={consent}
                    onCheckedChange={handleConsent}
                    aria-describedby={consentError ? consentErrorId : undefined}
                  />
                  <CheckboxContent>
                    <CheckboxLabel required>
                      {`I consent to receiving notifications on WhatsApp at ${whatsappNumber}.`}
                    </CheckboxLabel>
                    <CheckboxDescription>
                      You can withdraw this consent at any time.
                    </CheckboxDescription>
                    {consentError && (
                      <Body2 id={consentErrorId} role='alert' className='text-error-text m-0'>
                        Tick the box to give your consent.
                      </Body2>
                    )}
                  </CheckboxContent>
                </CheckboxField>
                <Button
                  loading={savingWhatsapp}
                  onClick={handleEnableWhatsapp}
                  contentContainerClassName='whitespace-normal'
                  className='mobile:min-h-11 mobile:w-full'
                >
                  Enable WhatsApp notifications
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value='subscriptions' className='p-0'>
            <PanelHeading
              title='Manage all subscriptions'
              description='A complete overview of every notification type and a quick way to opt out of optional ones.'
            />
            <Label2 className='font-bold text-neutral-700 uppercase'>
              Optional: you can turn these off
            </Label2>
            <ul role='list' aria-label='Optional notifications' className={cn(ROWS, 'mb-6')}>
              {value.subscriptions.map(subscription => (
                <PreferenceRow
                  key={subscription.id}
                  {...subscription}
                  onChange={toggle.bind(null, 'subscription', subscription.id)}
                />
              ))}
            </ul>
            <Label2 className='font-bold text-neutral-700 uppercase'>Mandatory: always sent</Label2>
            <ul role='list' aria-label='Mandatory notifications' className={ROWS}>
              {mandatory.map(option => (
                <LockedRow key={option.id} {...option} />
              ))}
            </ul>
          </TabsContent>
        </div>
      </Tabs>
    </PortalShell>
  );
}

export type {
  INotificationPreferences,
  INotificationPreferencesProps,
  IPreferenceOption,
  IPreferenceToggle,
  TPreferenceChange,
  TPreferencesTab,
};
export { NotificationPreferences };
