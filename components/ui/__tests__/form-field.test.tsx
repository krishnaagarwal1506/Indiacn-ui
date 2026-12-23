import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { FormField, FormFieldGroup } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';

describe('FormField', () => {
  it('names and describes its control', async () => {
    render(
      <FormField label='Full name' helpText='As on your card.'>
        <Input />
      </FormField>,
    );
    const input = screen.getByRole('textbox', { name: 'Full name' });

    expect(input).toHaveAccessibleDescription('As on your card.');
    await userEvent.click(screen.getByText('Full name'));
    expect(input).toHaveFocus();
  });

  it('keeps an id and description the control already has', () => {
    render(
      <>
        <div id='extra'>Extra.</div>
        <FormField label='PAN' helpText='Ten characters.'>
          <Input id='pan' aria-describedby='extra' />
        </FormField>
      </>,
    );
    const input = screen.getByLabelText('PAN');

    expect(input).toHaveAttribute('id', 'pan');
    expect(input).toHaveAccessibleDescription('Extra. Ten characters.');
  });

  it('adds no description without help text', () => {
    render(
      <FormField label='Name'>
        <Input />
      </FormField>,
    );

    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-describedby');
  });

  it('marks the control invalid for the error status only', () => {
    render(
      <>
        <FormField label='Bad' status='error'>
          <Input />
        </FormField>
        <FormField label='Good' status='success'>
          <Input />
        </FormField>
      </>,
    );

    expect(screen.getByLabelText('Bad')).toBeInvalid();
    expect(screen.getByLabelText('Good')).toBeValid();
  });

  it('makes the control required and keeps the asterisk out of its name', () => {
    render(
      <FormField label='Name' required>
        <Input />
      </FormField>,
    );

    expect(screen.getByRole('textbox', { name: 'Name' })).toBeRequired();
    expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true');
  });

  it('says when a field is optional', () => {
    render(
      <FormField label='Landmark' optionalLabel='(वैकल्पिक)' optional>
        <Input />
      </FormField>,
    );

    expect(screen.getByRole('textbox', { name: 'Landmark (वैकल्पिक)' })).not.toBeRequired();
  });

  it('disables the control', () => {
    render(
      <FormField label='Name' disabled>
        <Input />
      </FormField>,
    );

    expect(screen.getByLabelText('Name')).toBeDisabled();
  });

  it('gives a plain element no size or status attribute', () => {
    render(
      <FormField label='Name' size='l' status='error'>
        <input />
      </FormField>,
    );
    const input = screen.getByLabelText('Name');

    expect(input).not.toHaveAttribute('size');
    expect(input).not.toHaveAttribute('status');
    expect(input).toBeInvalid();
  });

  it('hands the props to a function child', () => {
    render(
      <FormField label='Name' helpText='Help.' required>
        {control => (
          <div>
            <input {...control} />
          </div>
        )}
      </FormField>,
    );
    const input = screen.getByRole('textbox', { name: 'Name' });

    expect(input).toBeRequired();
    expect(input).toHaveAccessibleDescription('Help.');
  });
});

describe('FormFieldGroup', () => {
  it('is a named, described group that disables its fields', () => {
    render(
      <FormFieldGroup legend='Date of birth' helpText='DD MM YYYY' layout='row' disabled>
        <FormField label='Day'>
          <Input />
        </FormField>
      </FormFieldGroup>,
    );

    expect(screen.getByRole('group', { name: 'Date of birth' })).toHaveAccessibleDescription(
      'DD MM YYYY',
    );
    expect(screen.getByLabelText('Day')).toBeDisabled();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <FormFieldGroup legend='Address' helpText='Current address' required>
        <FormField label='Street' helpText='Enter a street.' status='error' required>
          <Input />
        </FormField>
        <FormField label='Landmark' optional>
          <Input />
        </FormField>
      </FormFieldGroup>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
