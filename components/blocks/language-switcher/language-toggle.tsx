'use client';

import { useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { cn } from '@/lib/utils';

import type { ILanguageControlProps } from '@/components/blocks/language-switcher/types';

/*
 * UX4G 3.4 Language Switcher: a selector, an inline toggle above a form, and a notice for a page
 * that is not translated.
 *
 * Departures from 3.4: every language name carries its own `lang`, so a screen reader changes
 * voice for it; and there is no "Translate with browser" button, because a page cannot start the
 * browser's translation. The notice says so in words.
 */

const DEFAULT_VISIBLE = 5;

interface ILanguageChipProps {
  code: string;
  label: string;
  selected: boolean;
  onSelect: (code: string) => void;
}

/** One language of the toggle. */
function LanguageChip({ code, label, selected, onSelect }: ILanguageChipProps) {
  const handleSelect = () => {
    if (!selected) onSelect(code);
  };

  return (
    <Chip
      type='choice'
      lang={code}
      selected={selected}
      onSelectedChange={handleSelect}
      className='mobile:min-h-11 mobile:px-3'
    >
      {label}
    </Chip>
  );
}

interface ILanguageToggleProps extends ILanguageControlProps {
  /** Languages shown before "more". The one in use is always shown. */
  visible?: number;
  className?: string;
  'aria-label'?: string;
}

/** Languages as a row of buttons, for the top of a form or an article. */
function LanguageToggle({
  className,
  languages,
  value,
  onValueChange,
  visible = DEFAULT_VISIBLE,
  'aria-label': ariaLabel = 'Language',
}: ILanguageToggleProps) {
  const groupRef = useRef<HTMLDivElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const shown = isExpanded
    ? languages
    : languages.filter(({ code }, index) => index < visible || code === value);
  const hiddenCount = languages.length - shown.length;
  const handleExpand = () => {
    setIsExpanded(true);
    // The button goes away, so focus moves to the first language it was hiding.
    const next = shown.findIndex(({ code }, index) => code !== languages[index].code);
    const index = next === -1 ? shown.length : next;
    requestAnimationFrame(() =>
      groupRef.current?.querySelectorAll<HTMLElement>('[data-slot=chip]')[index]?.focus(),
    );
  };

  return (
    <div
      ref={groupRef}
      role='group'
      aria-label={ariaLabel}
      className={cn('flex flex-wrap items-center gap-2', className)}
    >
      {shown.map(({ code, label }) => (
        <LanguageChip
          key={code}
          code={code}
          label={label}
          selected={code === value}
          onSelect={onValueChange}
        />
      ))}
      {hiddenCount > 0 && (
        <Button
          variant='text'
          size='s'
          aria-label={`Show ${hiddenCount} more ${hiddenCount === 1 ? 'language' : 'languages'}`}
          className='mobile:min-h-11'
          onClick={handleExpand}
        >
          {`+${hiddenCount} more`}
        </Button>
      )}
    </div>
  );
}

export { LanguageToggle };
