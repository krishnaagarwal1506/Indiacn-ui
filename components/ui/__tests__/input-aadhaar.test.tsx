import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  formatAadhaar,
  InputAadhaar,
  isValidAadhaar,
  maskAadhaar,
} from '@/components/ui/input-aadhaar';

/** Root-level function "field" should have a JSDoc comment */
const field = () => screen.getByRole<HTMLInputElement>('textbox');

/** React component "Controlled" should have a JSDoc comment */
function Controlled({ onValueChange }: { onValueChange: (digits: string) => void }) {
  const [value, setValue] = useState('');
  const handleChange = (next: string) => {
    setValue(next);
    onValueChange(next);
  };
  return <InputAadhaar aria-label='Aadhaar' value={value} onValueChange={handleChange} />;
}

describe('InputAadhaar', () => {
  it('groups digits in fours, drops other characters and stops at twelve', async () => {
    render(<InputAadhaar aria-label='Aadhaar' />);
    await userEvent.type(field(), '23a4-1234123467 89');

    expect(field()).toHaveValue('2341 2341 2346');
  });

  it('reports bare digits, controlled', async () => {
    const onValueChange = vi.fn();
    render(<Controlled onValueChange={onValueChange} />);
    await userEvent.type(field(), '23412');

    expect(field()).toHaveValue('2341 2');
    expect(onValueChange).toHaveBeenLastCalledWith('23412');
  });

  it('accepts a pasted number with separators', async () => {
    render(<InputAadhaar aria-label='Aadhaar' />);
    await userEvent.click(field());
    await userEvent.paste('2341-2341-2346');

    expect(field()).toHaveValue('2341 2341 2346');
  });

  it('keeps the caret in place when a middle digit is added or deleted', async () => {
    render(<InputAadhaar aria-label='Aadhaar' defaultValue='23412341' />);
    await userEvent.type(field(), '9', { initialSelectionStart: 2, initialSelectionEnd: 2 });

    expect(field()).toHaveValue('2394 1234 1');
    expect(field().selectionStart).toBe(3);

    await userEvent.keyboard('{Backspace}');
    expect(field()).toHaveValue('2341 2341');
    expect(field().selectionStart).toBe(2);
  });

  it('lets Backspace travel past a space', async () => {
    render(<InputAadhaar aria-label='Aadhaar' defaultValue='23412' />);
    await userEvent.type(field(), '{Backspace}{Backspace}');

    expect(field()).toHaveValue('234');
  });

  it('submits the bare digits and nothing when disabled', () => {
    render(
      <form data-testid='form'>
        <InputAadhaar aria-label='A' name='aadhaar' defaultValue='2341 2341 2346' />
        <InputAadhaar aria-label='B' name='other' defaultValue='234123412346' disabled />
      </form>,
    );
    const data = new FormData(screen.getByTestId<HTMLFormElement>('form'));

    expect([...data.entries()]).toEqual([['aadhaar', '234123412346']]);
  });

  it('fails the native check until all twelve digits are there', async () => {
    render(<InputAadhaar aria-label='Aadhaar' defaultValue='23412341234' required />);

    expect(field().checkValidity()).toBe(false);
    await userEvent.type(field(), '6');
    expect(field().checkValidity()).toBe(true);
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<InputAadhaar aria-label='Aadhaar' name='a' status='error' />);

    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Aadhaar helpers', () => {
  it('formats partial and complete numbers', () => {
    expect(formatAadhaar('')).toBe('');
    expect(formatAadhaar('2341')).toBe('2341');
    expect(formatAadhaar('23412')).toBe('2341 2');
  });

  it('masks all but the last four digits, and incomplete numbers entirely', () => {
    expect(maskAadhaar('2341 2341 2346')).toBe('XXXX XXXX 2346');
    expect(maskAadhaar('23412341')).toBe('XXXX XXXX XXXX');
  });

  it('checks the length, first digit and check digit', () => {
    expect(isValidAadhaar('2341 2341 2346')).toBe(true);
    expect(isValidAadhaar('234123412347')).toBe(false);
    // Two neighbours swapped.
    expect(isValidAadhaar('324123412346')).toBe(false);
    expect(isValidAadhaar('23412341234')).toBe(false);
    expect(isValidAadhaar('123412341234')).toBe(false);
    expect(isValidAadhaar('2341x2341234')).toBe(false);
  });

  it('catches every single-digit mistake', () => {
    const valid = '234123412346';
    for (let i = 0; i < valid.length; i += 1) {
      for (let d = 0; d < 10; d += 1) {
        if (String(d) === valid[i]) continue;
        expect(isValidAadhaar(valid.slice(0, i) + d + valid.slice(i + 1))).toBe(false);
      }
    }
  });
});
