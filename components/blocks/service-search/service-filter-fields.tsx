'use client';

import { ChangeEvent, useId } from 'react';

import {
  Checkbox,
  CheckboxContent,
  CheckboxField,
  CheckboxGroup,
  CheckboxLabel,
} from '@/components/ui/checkbox';
import { FormField } from '@/components/ui/form-field';
import {
  RadioGroup,
  RadioGroupContent,
  RadioGroupField,
  RadioGroupItem,
  RadioGroupLabel,
} from '@/components/ui/radio-group';
import { Select } from '@/components/ui/select';
import { Label1 } from '@/components/ui/typography';

import type {
  IServiceFilters,
  TServiceFee,
  TServiceTime,
} from '@/components/blocks/service-search/types';

const FEE_OPTIONS: { value: TServiceFee; label: string }[] = [
  { value: 'all', label: 'All fees' },
  { value: 'free', label: 'Free only' },
  { value: 'paid', label: 'Paid only' },
];

const TIME_OPTIONS: { value: TServiceTime; label: string }[] = [
  { value: 'any', label: 'Any time' },
  { value: 'same-day', label: 'Same day' },
  { value: 'week', label: 'Within 7 days' },
  { value: 'month', label: 'Within 30 days' },
];

interface IServiceFilterFieldsProps {
  filters: IServiceFilters;
  states: string[];
  departments: string[];
  onChange: (changes: Partial<IServiceFilters>) => void;
}

interface IFilterRadiosProps<TValue extends string> {
  title: string;
  options: { value: TValue; label: string }[];
  value: TValue;
  onChange: (value: TValue) => void;
}

/** A titled set of radio buttons in the filter panel. */
function FilterRadios<TValue extends string>({
  title,
  options,
  value,
  onChange,
}: IFilterRadiosProps<TValue>) {
  const titleId = useId();
  // Radix gives back a plain string; it is always one of `options`.
  const handleChange = (next: string) => onChange(next as TValue);

  return (
    <div className='flex flex-col gap-3 max-lg:gap-1'>
      <Label1 id={titleId} className='text-neutral'>
        {title}
      </Label1>
      <RadioGroup
        aria-labelledby={titleId}
        value={value}
        onValueChange={handleChange}
        className='max-lg:gap-0'
      >
        {options.map(option => (
          <RadioGroupField key={option.value} className='max-lg:py-3'>
            <RadioGroupItem value={option.value} />
            <RadioGroupContent>
              <RadioGroupLabel>{option.label}</RadioGroupLabel>
            </RadioGroupContent>
          </RadioGroupField>
        ))}
      </RadioGroup>
    </div>
  );
}

/** The filter controls, shown in the sidebar and in the drawer. */
function ServiceFilterFields({
  filters,
  states,
  departments,
  onChange,
}: IServiceFilterFieldsProps) {
  const departmentsId = useId();
  const handleState = (event: ChangeEvent<HTMLSelectElement>) =>
    onChange({ state: event.target.value });
  const handleDepartments = (next: string[]) => onChange({ departments: next });
  const handleFee = (fee: TServiceFee) => onChange({ fee });
  const handleTime = (time: TServiceTime) => onChange({ time });

  return (
    <div className='flex flex-col gap-6'>
      {states.length > 0 && (
        <FormField label='State'>
          <Select value={filters.state} onChange={handleState}>
            <option value=''>All states</option>
            {states.map(state => (
              <option key={state}>{state}</option>
            ))}
          </Select>
        </FormField>
      )}
      {departments.length > 1 && (
        <div className='flex flex-col gap-3 max-lg:gap-1'>
          <Label1 id={departmentsId} className='text-neutral'>
            Department
          </Label1>
          <CheckboxGroup
            aria-labelledby={departmentsId}
            value={filters.departments}
            onValueChange={handleDepartments}
            className='max-lg:gap-0'
          >
            {departments.map(department => (
              <CheckboxField key={department} className='max-lg:py-3'>
                <Checkbox value={department} />
                <CheckboxContent>
                  <CheckboxLabel>{department}</CheckboxLabel>
                </CheckboxContent>
              </CheckboxField>
            ))}
          </CheckboxGroup>
        </div>
      )}
      <FilterRadios title='Fee' options={FEE_OPTIONS} value={filters.fee} onChange={handleFee} />
      <FilterRadios
        title='Delivery time'
        options={TIME_OPTIONS}
        value={filters.time}
        onChange={handleTime}
      />
    </div>
  );
}

export { ServiceFilterFields };
