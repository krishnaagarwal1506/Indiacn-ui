'use client';

import { useRef, useState } from 'react';

import { ActionError } from '@/components/blocks/citizen-profile/profile-card';
import { getActionError } from '@/components/blocks/citizen-profile/utils';
import {
  Toggle,
  ToggleContent,
  ToggleDescription,
  ToggleField,
  ToggleLabel,
} from '@/components/ui/toggle';

import type {
  INotificationChannel,
  TActionResult,
} from '@/components/blocks/citizen-profile/types';

interface INotificationRowProps {
  channel: INotificationChannel;
  onChange: (id: string, enabled: boolean) => TActionResult | Promise<TActionResult>;
}

/** Switch for one channel. It goes back if the change could not be saved. */
function NotificationRow({ channel, onChange }: INotificationRowProps) {
  const { id, label, description } = channel;
  const [enabled, setEnabled] = useState(channel.enabled);
  const [known, setKnown] = useState(channel.enabled);
  const [error, setError] = useState<string | null>(null);
  const saving = useRef(false);

  // The app has newer settings than the ones the switch started with.
  if (known !== channel.enabled) {
    setKnown(channel.enabled);
    setEnabled(channel.enabled);
  }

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

export { NotificationRow };
