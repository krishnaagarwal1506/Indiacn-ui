'use client';

import { Star, User } from 'lucide-react';
import { useCallback, useState } from 'react';

import { Chip, ChipGroup } from '@/components/ui/chip';

/** No-op callback for demo purposes. */
const noop = () => {};

export function ChipDefault() {
  return <Chip>Label</Chip>;
}

export function ChipTypes() {
  return (
    <div className='flex flex-wrap items-center gap-2'>
      <Chip type='filter'>Filter</Chip>
      <Chip type='choice'>Choice</Chip>
      <Chip type='input' onRemove={noop}>
        Input
      </Chip>
    </div>
  );
}

export function ChipSizes() {
  return (
    <div className='flex flex-wrap items-center gap-2'>
      <Chip type='input' size='xs' onRemove={noop}>
        Extra small
      </Chip>
      <Chip type='input' size='s' onRemove={noop}>
        Small
      </Chip>
      <Chip type='input' size='m' onRemove={noop}>
        Medium
      </Chip>
    </div>
  );
}

export function ChipWithIcon() {
  return (
    <div className='flex flex-wrap gap-2'>
      <Chip icon={<Star />}>Favourite</Chip>
      <Chip type='choice' icon={<User />}>
        User
      </Chip>
      <Chip type='input' icon={<User />} onRemove={noop}>
        Asha
      </Chip>
    </div>
  );
}

function RemovableCity({ city, onRemove }: { city: string; onRemove: (city: string) => void }) {
  const handleRemove = useCallback(() => onRemove(city), [city, onRemove]);

  return (
    <Chip type='input' removeLabel={`Remove ${city}`} onRemove={handleRemove}>
      {city}
    </Chip>
  );
}

export function ChipRemovable() {
  const [items, setItems] = useState(['Delhi', 'Mumbai', 'Chennai']);
  const handleRemove = useCallback(
    (city: string) => setItems(prev => prev.filter(i => i !== city)),
    [],
  );

  return (
    <div className='flex flex-wrap gap-2'>
      {items.map(item => (
        <RemovableCity key={item} city={item} onRemove={handleRemove} />
      ))}
    </div>
  );
}

export function ChipDisabled() {
  return (
    <div className='flex flex-wrap gap-2'>
      <Chip disabled>Filter</Chip>
      <Chip selected disabled>
        Selected filter
      </Chip>
      <Chip type='choice' disabled>
        Choice
      </Chip>
      <Chip type='choice' selected disabled>
        Selected choice
      </Chip>
      <Chip type='input' disabled onRemove={noop}>
        Input
      </Chip>
    </div>
  );
}

export function ChipFilter() {
  const [selected, setSelected] = useState<string[]>(['React']);

  return (
    <ChipGroup
      type='filter'
      aria-label='Frameworks'
      value={selected}
      onValueChange={setSelected}
      className='gap-2'
    >
      {['React', 'Vue', 'Angular', 'Svelte'].map(label => (
        <Chip key={label} value={label}>
          {label}
        </Chip>
      ))}
    </ChipGroup>
  );
}

export function ChipChoice() {
  const [value, setValue] = useState('Monthly');

  return (
    <ChipGroup
      type='choice'
      aria-label='Billing period'
      value={value}
      onValueChange={setValue}
      className='gap-2'
    >
      {['Daily', 'Weekly', 'Monthly', 'Yearly'].map(label => (
        <Chip key={label} value={label}>
          {label}
        </Chip>
      ))}
    </ChipGroup>
  );
}

const APPLICATION_COUNTS = [
  { label: 'All', count: 66 },
  { label: 'Pending', count: 14 },
  { label: 'Under review', count: 24 },
  { label: 'Rejected', count: 6 },
  { label: 'Completed', count: 12 },
];

export function ChipGroupCounts() {
  return (
    <div className='flex flex-col gap-6'>
      <ChipGroup type='filter' aria-label='Application status' defaultValue={['Completed']}>
        {APPLICATION_COUNTS.map(({ label, count }) => (
          <Chip key={label} value={label} count={count}>
            {label}
          </Chip>
        ))}
      </ChipGroup>
      <ChipGroup type='choice' aria-label='Show applications' defaultValue='Pending'>
        {APPLICATION_COUNTS.map(({ label, count }) => (
          <Chip key={label} value={label} count={count}>
            {label}
          </Chip>
        ))}
      </ChipGroup>
    </div>
  );
}

export function ChipGroupScroll() {
  return (
    <div className='w-full max-w-xs'>
      <ChipGroup type='choice' layout='scroll' aria-label='Category' defaultValue='All'>
        {['All', 'Education', 'Health', 'Transport', 'Agriculture', 'Housing'].map(label => (
          <Chip key={label} value={label}>
            {label}
          </Chip>
        ))}
      </ChipGroup>
    </div>
  );
}
