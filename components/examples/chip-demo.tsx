'use client';

import { Star, User } from 'lucide-react';
import { useCallback, useState } from 'react';

import { Chip } from '@/components/ui/chip';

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
      <Chip type='choice' disabled>
        Choice
      </Chip>
      <Chip type='input' disabled onRemove={noop}>
        Input
      </Chip>
    </div>
  );
}

interface ISelectableOptionProps {
  label: string;
  type: 'filter' | 'choice';
  selected: boolean;
  onToggle: (label: string) => void;
}

function SelectableOption({ label, type, selected, onToggle }: ISelectableOptionProps) {
  const handleChange = useCallback(() => onToggle(label), [label, onToggle]);

  return (
    <Chip type={type} selected={selected} onSelectedChange={handleChange}>
      {label}
    </Chip>
  );
}

export function ChipFilter() {
  const [selected, setSelected] = useState<string[]>(['React']);
  const toggle = useCallback((label: string) => {
    setSelected(prev => (prev.includes(label) ? prev.filter(l => l !== label) : [...prev, label]));
  }, []);

  return (
    <div className='flex flex-wrap gap-2'>
      {['React', 'Vue', 'Angular', 'Svelte'].map(label => (
        <SelectableOption
          key={label}
          label={label}
          type='filter'
          selected={selected.includes(label)}
          onToggle={toggle}
        />
      ))}
    </div>
  );
}

export function ChipChoice() {
  const [value, setValue] = useState('Monthly');

  return (
    <div className='flex flex-wrap gap-2'>
      {['Daily', 'Weekly', 'Monthly', 'Yearly'].map(label => (
        <SelectableOption
          key={label}
          label={label}
          type='choice'
          selected={value === label}
          onToggle={setValue}
        />
      ))}
    </div>
  );
}
