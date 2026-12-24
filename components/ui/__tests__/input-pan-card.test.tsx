import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { formatPan, InputPanCard, isValidPan } from '@/components/ui/input-pan-card';

/** Root-level function "field" should have a JSDoc comment */
const field = () => screen.getByRole<HTMLInputElement>('textbox');

describe('InputPanCard', () => {
  it('makes capitals, drops other characters and stops at ten', async () => {
    const onValueChange = vi.fn();
    render(<InputPanCard aria-label='PAN' onValueChange={onValueChange} />);
    await userEvent.type(field(), 'abc-pe 1234fxx');

    expect(field()).toHaveValue('ABCPE1234F');
    expect(onValueChange).toHaveBeenLastCalledWith('ABCPE1234F');
    expect(onValueChange).toHaveBeenCalledTimes(10);
  });

  it('keeps the caret in place when a middle character is edited', async () => {
    render(<InputPanCard aria-label='PAN' defaultValue='ABPE' />);
    await userEvent.type(field(), 'c', { initialSelectionStart: 2, initialSelectionEnd: 2 });

    expect(field()).toHaveValue('ABCPE');
    expect(field().selectionStart).toBe(3);
  });

  it('follows a controlled value', () => {
    const { rerender } = render(<InputPanCard aria-label='PAN' value='abcpe' />);
    expect(field()).toHaveValue('ABCPE');
    rerender(<InputPanCard aria-label='PAN' value='' />);
    expect(field()).toHaveValue('');
  });

  it('submits its value and uses the native pattern check', () => {
    render(
      <form data-testid='form'>
        <InputPanCard aria-label='PAN' name='pan' defaultValue='abcpe1234' />
      </form>,
    );

    expect(screen.getByTestId('form')).toHaveFormValues({ pan: 'ABCPE1234' });
    expect(field().checkValidity()).toBe(false);
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<InputPanCard aria-label='PAN' status='error' />);

    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('PAN helpers', () => {
  it('formats and validates', () => {
    expect(formatPan('abcpe 1234 f')).toBe('ABCPE1234F');
    expect(isValidPan('abcpe1234f')).toBe(true);
    expect(isValidPan('ABCPE12345')).toBe(false);
    expect(isValidPan('ABCPE1234')).toBe(false);
    // X is not a holder type.
    expect(isValidPan('ABCXE1234F')).toBe(false);
  });
});
