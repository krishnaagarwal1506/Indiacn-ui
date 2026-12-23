'use client';

import { Info } from 'lucide-react';
import { useCallback, useId, useState } from 'react';

import { Label } from '@/components/ui/label';
import {
  Slider,
  SliderDescription,
  SliderField,
  SliderHeader,
  SliderInputs,
  SliderLabel,
  SliderValue,
} from '@/components/ui/slider';

export function SliderDefault() {
  const [value, setValue] = useState([40]);
  const labelId = useId();

  return (
    <div className='w-full max-w-[360px]'>
      <Label id={labelId} className='mb-3 block'>
        Household income share
      </Label>
      <Slider aria-labelledby={labelId} value={value} onValueChange={setValue} showLabels />
    </div>
  );
}

export function SliderRange() {
  const [value, setValue] = useState([25, 75]);
  const labelId = useId();

  return (
    <div className='w-full max-w-[360px]'>
      <Label id={labelId} className='mb-3 block'>
        Age range
      </Label>
      <Slider aria-labelledby={labelId} value={value} onValueChange={setValue} showLabels />
    </div>
  );
}

export function SliderFormatted() {
  const [value, setValue] = useState([20000, 65000]);
  const labelId = useId();
  const formatRupees = useCallback((amount: number) => `₹${amount.toLocaleString('en-IN')}`, []);

  return (
    <div className='w-full max-w-[360px]'>
      <Label id={labelId} className='mb-3 block'>
        Annual income
      </Label>
      <Slider
        aria-labelledby={labelId}
        value={value}
        onValueChange={setValue}
        min={0}
        max={100000}
        step={5000}
        showLabels
        formatValue={formatRupees}
      />
    </div>
  );
}

export function SliderDisabled() {
  const labelId = useId();

  return (
    <div className='w-full max-w-[360px]'>
      <Label id={labelId} className='mb-3 block'>
        Locked after submission
      </Label>
      <Slider aria-labelledby={labelId} defaultValue={[30, 60]} showLabels disabled />
    </div>
  );
}

export function SliderSizes() {
  return (
    <div className='grid w-full max-w-[360px] gap-8'>
      <SliderField size='s' defaultValue={[40]}>
        <SliderHeader>
          <SliderLabel>Small</SliderLabel>
          <SliderValue />
        </SliderHeader>
        <Slider />
      </SliderField>
      <SliderField size='m' defaultValue={[40]}>
        <SliderHeader>
          <SliderLabel>Medium</SliderLabel>
          <SliderValue />
        </SliderHeader>
        <Slider />
      </SliderField>
    </div>
  );
}

export function SliderWithLabel() {
  return (
    <SliderField className='max-w-[360px]' defaultValue={[60]}>
      <SliderHeader>
        <SliderLabel required icon={<Info />}>
          Processing priority
        </SliderLabel>
        <SliderValue />
      </SliderHeader>
      <Slider />
      <SliderDescription icon={<Info />}>
        Higher priority applications are reviewed first.
      </SliderDescription>
    </SliderField>
  );
}

export function SliderWithInput() {
  return (
    <SliderField className='max-w-[360px]' size='m' defaultValue={[50]}>
      <SliderHeader>
        <SliderLabel>Volume</SliderLabel>
        <SliderInputs />
      </SliderHeader>
      <Slider />
    </SliderField>
  );
}

export function SliderWithSteps() {
  return (
    <SliderField className='max-w-[360px]' defaultValue={[40]} step={10}>
      <SliderHeader>
        <SliderLabel>Satisfaction</SliderLabel>
        <SliderValue />
      </SliderHeader>
      <Slider showSteps />
    </SliderField>
  );
}

export function SliderRangeField() {
  return (
    <SliderField className='max-w-[360px]' defaultValue={[20, 70]} step={10}>
      <SliderHeader>
        <SliderLabel required icon={<Info />}>
          Age range
        </SliderLabel>
      </SliderHeader>
      <SliderInputs />
      <Slider showSteps />
      <SliderDescription>Drag the thumbs or type a minimum and maximum.</SliderDescription>
    </SliderField>
  );
}

export function SliderRangeValue() {
  return (
    <SliderField className='max-w-[360px]' defaultValue={[20, 70]} step={10}>
      <SliderHeader>
        <SliderLabel>Budget share</SliderLabel>
      </SliderHeader>
      <SliderValue />
      <Slider showSteps />
      <SliderDescription>The minimum and maximum show at the ends of the row.</SliderDescription>
    </SliderField>
  );
}
