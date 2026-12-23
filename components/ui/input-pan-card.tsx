'use client';

import { ChangeEvent, ComponentProps, useState } from 'react';

import { Input } from '@/components/ui/input';

/*
 * UX4G 3.4 PAN card input: the m Input. Letters are made capital, anything but A-Z and 0-9 is
 * dropped and the length stops at 10.
 *
 * Beyond 3.4:
 * - The caret keeps its place when a character in the middle is edited; 3.4 jumps to the end.
 * - `isValidPan` also checks the fourth character, which stands for the kind of holder.
 */

const PAN_LENGTH = 10;

/** `text` as PAN characters: capitals and digits only, at most 10. */
function formatPan(text: string): string {
  return text
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, PAN_LENGTH);
}

/**
 * Whether `value` is a well-formed PAN: five letters, four digits and a letter, where the
 * fourth letter is a known holder type (P for a person, C for a company, and so on). It does
 * not show that the PAN was issued.
 */
function isValidPan(value: string): boolean {
  return /^[A-Z]{3}[ABCFGHJLPT][A-Z][0-9]{4}[A-Z]$/.test(value.trim().toUpperCase());
}

interface IInputPanCardProps
  extends Omit<
    ComponentProps<typeof Input>,
    'value' | 'defaultValue' | 'type' | 'maxLength' | 'pattern' | 'onClear'
  > {
  value?: string;
  defaultValue?: string;
  /** Called with the cleaned-up PAN: capitals and digits, up to 10. */
  onValueChange?: (pan: string) => void;
}

/**
 * Text field for a 10-character PAN, put in capitals as it is typed or pasted. Name it with a
 * `Label` or `FormField`.
 */
function InputPanCard({
  value,
  defaultValue = '',
  onValueChange,
  onChange,
  placeholder = 'ABCDE1234F',
  title = 'Five letters, four digits and a letter',
  ...props
}: IInputPanCardProps) {
  const [internal, setInternal] = useState(() => formatPan(defaultValue));
  const pan = value === undefined ? internal : formatPan(value);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const caret = input.selectionStart ?? input.value.length;
    const position = formatPan(input.value.slice(0, caret)).length;
    const next = formatPan(input.value);

    // Write the cleaned text now, so the caret can go back after the same character as before.
    input.value = next;
    input.setSelectionRange(position, position);

    if (value === undefined) setInternal(next);
    onChange?.(event);
    if (next !== pan) onValueChange?.(next);
  };

  return (
    <Input
      type='text'
      autoComplete='off'
      autoCapitalize='characters'
      autoCorrect='off'
      spellCheck={false}
      pattern='[A-Z]{5}[0-9]{4}[A-Z]'
      title={title}
      placeholder={placeholder}
      {...props}
      value={pan}
      onChange={handleChange}
    />
  );
}

export type { IInputPanCardProps };

export { formatPan, InputPanCard, isValidPan };
