import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { Select } from '@/components/ui/select';

const OPTIONS = (
  <>
    <option value='KA'>Karnataka</option>
    <option value='KL'>Kerala</option>
  </>
);

describe('Select', () => {
  it('shows the placeholder first and holds no value', () => {
    render(
      <Select aria-label='State' placeholder='Choose a state'>
        {OPTIONS}
      </Select>,
    );

    expect(screen.getByRole('combobox', { name: 'State' })).toHaveDisplayValue('Choose a state');
    expect(screen.getByRole('combobox')).toHaveValue('');
  });

  it('starts on the default value, or the first option without a placeholder', () => {
    render(
      <>
        <Select aria-label='A' placeholder='Choose' defaultValue='KL'>
          {OPTIONS}
        </Select>
        <Select aria-label='B'>{OPTIONS}</Select>
      </>,
    );

    expect(screen.getByLabelText('A')).toHaveValue('KL');
    expect(screen.getByLabelText('B')).toHaveValue('KA');
  });

  it('reports a choice and submits it', async () => {
    const onChange = vi.fn();
    render(
      <form data-testid='form'>
        <Select aria-label='State' name='state' placeholder='Choose' onChange={onChange}>
          {OPTIONS}
        </Select>
      </form>,
    );
    await userEvent.selectOptions(screen.getByRole('combobox'), 'Kerala');

    expect(onChange).toHaveBeenCalledOnce();
    expect(screen.getByTestId('form')).toHaveFormValues({ state: 'KL' });
  });

  it('is invalid while a required select shows its placeholder', async () => {
    render(
      <Select aria-label='State' placeholder='Choose' required>
        {OPTIONS}
      </Select>,
    );
    const select = screen.getByRole<HTMLSelectElement>('combobox');

    expect(select.checkValidity()).toBe(false);
    await userEvent.selectOptions(select, 'KA');
    expect(select.checkValidity()).toBe(true);
  });

  it('sets aria-invalid for the error status, unless told otherwise', () => {
    render(
      <>
        <Select aria-label='A' status='error' />
        <Select aria-label='B' status='warning' />
        <Select aria-label='C' status='error' aria-invalid={false} />
      </>,
    );

    expect(screen.getByLabelText('A')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('B')).not.toHaveAttribute('aria-invalid');
    expect(screen.getByLabelText('C')).toHaveAttribute('aria-invalid', 'false');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <>
        <Select aria-label='State' placeholder='Choose' size='s'>
          {OPTIONS}
        </Select>
        <Select aria-label='District' status='error' size='l' disabled />
      </>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
