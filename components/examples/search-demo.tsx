'use client';

import { Mic, Sparkles } from 'lucide-react';
import { useCallback, useState } from 'react';

import {
  Search,
  SearchActionButton,
  SearchButton,
  type ISearchOption,
  type TSearchFilter,
  type TSearchSize,
} from '@/components/ui/search';
import { Body3 } from '@/components/ui/typography';

const SERVICES: ISearchOption[] = [
  { value: 'passport', label: 'Passport renewal' },
  { value: 'pan', label: 'PAN card application' },
  { value: 'aadhaar', label: 'Aadhaar address update' },
  { value: 'driving', label: 'Driving licence renewal' },
  { value: 'voter', label: 'Voter ID correction' },
  { value: 'ration', label: 'Ration card application' },
];

export function SearchDefault() {
  const [value, setValue] = useState('');
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => setValue(e.target.value),
    [],
  );
  const handleClear = useCallback(() => setValue(''), []);
  return (
    <div className='w-full max-w-sm'>
      <Search
        label='Search'
        placeholder='Search for...'
        value={value}
        onChange={handleChange}
        onClear={handleClear}
      />
    </div>
  );
}

const SIZES: { size: TSearchSize; label: string }[] = [
  { size: 's', label: 'Small search' },
  { size: 'm', label: 'Medium search' },
  { size: 'l', label: 'Large search' },
];

export function SearchSizes() {
  return (
    <div className='flex w-full max-w-sm flex-col gap-4'>
      {SIZES.map(({ size, label }) => (
        <Search
          key={size}
          size={size}
          label={label}
          placeholder='Search for...'
          options={SERVICES}
          actions={
            <SearchActionButton aria-label='Voice search'>
              <Mic aria-hidden />
            </SearchActionButton>
          }
          trailing={<SearchButton aria-label='Search' />}
        />
      ))}
    </div>
  );
}

export function SearchLoading() {
  return (
    <div className='w-full max-w-sm'>
      <Search label='Search' placeholder='Search for...' defaultValue='Passport' loading />
    </div>
  );
}

const FILTERS: { filter: TSearchFilter; label: string; hint: string }[] = [
  { filter: 'contains', label: 'Search mode: contains', hint: 'Try "card".' },
  { filter: 'starts-with', label: 'Search mode: starts with', hint: 'Try "ration".' },
  {
    filter: 'starts-with-term',
    label: 'Search mode: starts with term',
    hint: 'Try "card app" or "renewal".',
  },
];

export function SearchFilterModes() {
  return (
    <div className='grid w-full max-w-sm gap-6'>
      {FILTERS.map(({ filter, label, hint }) => (
        <div key={filter} className='grid gap-1'>
          <Search
            label={label}
            placeholder='Search services...'
            filter={filter}
            options={SERVICES}
          />
          <Body3 className='text-neutral-600'>{hint}</Body3>
        </div>
      ))}
    </div>
  );
}

export function SearchResults() {
  const [value, setValue] = useState('');
  const [picked, setPicked] = useState<string>();
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => setValue(e.target.value),
    [],
  );
  const handleClear = useCallback(() => setValue(''), []);
  const handleSelect = useCallback((option: ISearchOption) => {
    setValue(option.label);
    setPicked(option.label);
  }, []);
  return (
    <div className='grid w-full max-w-sm gap-2'>
      <Search
        label='Search services'
        placeholder='Search services...'
        value={value}
        options={SERVICES}
        onChange={handleChange}
        onClear={handleClear}
        onSelect={handleSelect}
      />
      <Body3 className='text-neutral-600'>
        {picked ? `Selected: ${picked}` : 'Type to search.'}
      </Body3>
    </div>
  );
}

export function SearchWithTrailingActions() {
  const handleSubmit = useCallback((e: React.FormEvent<HTMLFormElement>) => e.preventDefault(), []);
  return (
    <form role='search' className='w-full max-w-md' onSubmit={handleSubmit}>
      <Search
        size='l'
        label='Search for services'
        placeholder='Search for services'
        actions={
          <>
            <SearchActionButton aria-label='Voice search'>
              <Mic aria-hidden />
            </SearchActionButton>
            <SearchActionButton aria-label='Ask the assistant'>
              <Sparkles aria-hidden />
            </SearchActionButton>
          </>
        }
        trailing={<SearchButton aria-label='Search' />}
      />
    </form>
  );
}
