'use client';

import { useState } from 'react';

import { IndiaMap } from '@/components/ui/india-map';
import { Body2 } from '@/components/ui/typography';
import { INDIA_STATES } from '@/lib/india-map-data';

import type { TIndiaMapData } from '@/components/ui/india-map';
import type { TIndiaStateCode } from '@/lib/india-map-data';

/** Sample figures, not real statistics. */
const APPLICATIONS: TIndiaMapData = {
  AN: 420,
  AP: 18200,
  AR: 910,
  AS: 9600,
  BR: 24100,
  CG: 8800,
  CH: 760,
  DH: 540,
  DL: 16900,
  GA: 1300,
  GJ: 21400,
  HP: 4100,
  HR: 11800,
  JH: 9900,
  JK: 5200,
  KA: 26300,
  KL: 19700,
  LA: 310,
  LD: 90,
  MH: 34800,
  ML: 1500,
  MN: 1700,
  MP: 20600,
  MZ: 870,
  NL: 980,
  OD: 13300,
  PB: 12100,
  PY: 1100,
  RJ: 22900,
  SK: 620,
  TN: 28400,
  TR: 2100,
  TS: 17600,
  UK: 5900,
  UP: 38200,
  WB: 23700,
};

/** Service delivery rate where it has been reported. */
const ON_TIME: TIndiaMapData = { KA: 94, KL: 97, MH: 88, TN: 91, GJ: 83, RJ: 72, UP: 68, AS: 76 };
const ON_TIME_STEPS: [number, number, number, number] = [70, 80, 90, 95];
/** 94 becomes 94%. */
const formatPercent = (value: number) => `${value}%`;

export function IndiaMapDefault() {
  return <IndiaMap label='Applications received' data={APPLICATIONS} />;
}

export function IndiaMapSelectable() {
  const [selected, setSelected] = useState<TIndiaStateCode | null>('KA');
  const name = INDIA_STATES.find(({ code }) => code === selected)?.name;

  return (
    <div className='flex w-full flex-col gap-4'>
      <IndiaMap
        label='Choose a state'
        data={APPLICATIONS}
        selected={selected}
        onSelect={setSelected}
      />
      <Body2 role='status' className='text-neutral text-center'>
        Showing services for {name}
      </Body2>
    </div>
  );
}

export function IndiaMapThresholds() {
  return (
    <IndiaMap
      label='Services delivered on time'
      data={ON_TIME}
      thresholds={ON_TIME_STEPS}
      formatValue={formatPercent}
      noDataLabel='Not reported'
    />
  );
}
