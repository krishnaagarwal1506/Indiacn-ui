'use client';

import { Lock } from 'lucide-react';
import { useId } from 'react';

import { ROW } from '@/components/blocks/notification-preferences/utils';
import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { Tag } from '@/components/ui/tag';
import { Toggle } from '@/components/ui/toggle';
import { Body1, Body2 } from '@/components/ui/typography';

import type { IPreferenceOption } from '@/components/blocks/notification-preferences/types';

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

export { LockedRow, PanelHeading, PreferenceRow };
