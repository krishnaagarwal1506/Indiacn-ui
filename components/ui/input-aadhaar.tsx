'use client';

import { ChangeEvent, ComponentProps, useState } from 'react';

import { Input } from '@/components/ui/input';

/*
 * UX4G 3.4 Aadhaar input: the m Input with a numeric keyboard. Anything but digits is dropped,
 * the length stops at 12 and a space follows every fourth digit.
 *
 * Beyond 3.4:
 * - The caret keeps its place when a digit in the middle is edited; 3.4 jumps to the end.
 * - `onValueChange` and the submitted form value are the 12 bare digits, without the spaces.
 * - `isValidAadhaar` checks the Verhoeff check digit, which catches a mistyped digit and two
 *   swapped neighbours. 3.4 only checks the length.
 */

const AADHAAR_LENGTH = 12;

/** Verhoeff multiplication (the dihedral group D5) and permutation tables. */
const MULTIPLY = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];
const PERMUTE = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

/** The first 12 digits in `text`. */
const toDigits = (text: string) => text.replace(/\D/g, '').slice(0, AADHAAR_LENGTH);

/** Groups an Aadhaar number in fours: `234567890124` becomes `2345 6789 0124`. */
function formatAadhaar(value: string): string {
  return toDigits(value).replace(/(\d{4})(?=\d)/g, '$1 ');
}

/**
 * An Aadhaar number with all but its last four digits hidden, `XXXX XXXX 0124`, for showing a
 * saved number back to someone. A number that is not complete is hidden entirely.
 */
function maskAadhaar(value: string): string {
  const digits = toDigits(value);
  return `XXXX XXXX ${digits.length === AADHAAR_LENGTH ? digits.slice(-4) : 'XXXX'}`;
}

/**
 * Whether `value` is a well-formed Aadhaar number: 12 digits, not starting with 0 or 1, with a
 * correct check digit. It does not show that the number was issued; only UIDAI can.
 */
function isValidAadhaar(value: string): boolean {
  const digits = value.replace(/\s/g, '');
  if (!/^[2-9]\d{11}$/.test(digits)) return false;
  const check = [...digits]
    .reverse()
    .reduce((sum, digit, index) => MULTIPLY[sum][PERMUTE[index % 8][Number(digit)]], 0);
  return check === 0;
}

interface IInputAadhaarProps
  extends Omit<
    ComponentProps<typeof Input>,
    'value' | 'defaultValue' | 'type' | 'inputMode' | 'maxLength' | 'pattern' | 'onClear'
  > {
  /** The number, with or without spaces. */
  value?: string;
  defaultValue?: string;
  /** Called with the bare digits, up to 12, without spaces. */
  onValueChange?: (digits: string) => void;
}

/**
 * Text field for a 12-digit Aadhaar number, grouped in fours as it is typed or pasted. Name it
 * with a `Label` or `FormField`. With `name`, a form submits the bare digits.
 */
function InputAadhaar({
  value,
  defaultValue = '',
  onValueChange,
  onChange,
  name,
  form,
  disabled,
  placeholder = 'XXXX XXXX XXXX',
  title = 'Twelve digits',
  ...props
}: IInputAadhaarProps) {
  const [internal, setInternal] = useState(() => toDigits(defaultValue));
  const digits = value === undefined ? internal : toDigits(value);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const caret = input.selectionStart ?? input.value.length;
    const digitsBefore = toDigits(input.value.slice(0, caret)).length;
    const next = toDigits(input.value);

    // Write the grouped text now, so the caret can go back after the same digit as before.
    input.value = formatAadhaar(next);
    const position = digitsBefore + Math.max(0, Math.ceil(digitsBefore / 4) - 1);
    input.setSelectionRange(position, position);

    if (value === undefined) setInternal(next);
    onChange?.(event);
    if (next !== digits) onValueChange?.(next);
  };

  return (
    <>
      <Input
        type='text'
        inputMode='numeric'
        autoComplete='off'
        pattern='[0-9]{4} [0-9]{4} [0-9]{4}'
        title={title}
        placeholder={placeholder}
        form={form}
        disabled={disabled}
        {...props}
        value={formatAadhaar(digits)}
        onChange={handleChange}
      />
      {name !== undefined && (
        <input type='hidden' name={name} form={form} disabled={disabled} value={digits} />
      )}
    </>
  );
}

export type { IInputAadhaarProps };

export { formatAadhaar, InputAadhaar, isValidAadhaar, maskAadhaar };
