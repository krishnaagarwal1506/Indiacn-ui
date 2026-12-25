'use client';

import { ChevronDown, Globe } from 'lucide-react';
import { useId } from 'react';

import { LanguageName } from '@/components/blocks/language-switcher/language-name';
import {
  Dropdown,
  DropdownContent,
  DropdownRadioGroup,
  DropdownRadioItem,
  DropdownTrigger,
} from '@/components/ui/dropdown';
import { Label1 } from '@/components/ui/typography';

import type { ILanguageControlProps } from '@/components/blocks/language-switcher/types';

interface ILanguageSelectProps extends ILanguageControlProps {
  /** Visible label above the control. */
  label?: string;
}

/** The language in use, on a button that opens the full list. */
function LanguageSelect({
  languages,
  value,
  onValueChange,
  label = 'Interface language',
}: ILanguageSelectProps) {
  const baseId = useId();
  const current = languages.find(({ code }) => code === value) ?? languages[0];

  return (
    <div className='flex flex-col gap-1'>
      <Label1 id={`${baseId}-label`} className='text-neutral'>
        {label}
      </Label1>
      <Dropdown>
        <DropdownTrigger asChild>
          <button
            type='button'
            aria-labelledby={`${baseId}-label ${baseId}-value`}
            className='bg-neutral-0 text-neutral focus-visible:shadow-focus-ring flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-md border border-neutral-200 px-3 text-start transition-colors hover:border-neutral-300 focus-visible:outline-hidden motion-reduce:transition-none'
          >
            <Globe aria-hidden className='size-5 shrink-0 text-neutral-700' />
            <div id={`${baseId}-value`} className='min-w-0 flex-1'>
              {current && <LanguageName language={current} />}
            </div>
            <ChevronDown aria-hidden className='size-5 shrink-0' />
          </button>
        </DropdownTrigger>
        <DropdownContent className='max-h-[min(24rem,var(--radix-dropdown-menu-content-available-height))] w-(--radix-dropdown-menu-trigger-width)'>
          <DropdownRadioGroup value={current?.code} onValueChange={onValueChange}>
            {languages.map(language => (
              <DropdownRadioItem key={language.code} value={language.code}>
                <div className='flex flex-wrap gap-x-2'>
                  <LanguageName language={language} />
                  {language.name !== language.label && (
                    <Label1 className='text-neutral-700'>({language.name})</Label1>
                  )}
                </div>
              </DropdownRadioItem>
            ))}
          </DropdownRadioGroup>
        </DropdownContent>
      </Dropdown>
    </div>
  );
}

export { LanguageSelect };
