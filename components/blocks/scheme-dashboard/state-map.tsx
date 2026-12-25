'use client';

import { useMemo } from 'react';

import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { formatCount, formatPercent, percentOf } from '@/components/blocks/scheme-dashboard/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { IndiaMap } from '@/components/ui/india-map';
import { Body2 } from '@/components/ui/typography';

import type { IStateEnrolment } from '@/components/blocks/scheme-dashboard/types';
import type { TIndiaStateCode } from '@/lib/india-map-data';

/** Cut-offs between the five colours, in percent of the target. */
const STEPS: [number, number, number, number] = [40, 55, 70, 85];

interface IStateMapProps {
  states: IStateEnrolment[];
  selected: TIndiaStateCode | null;
  onSelect: (code: TIndiaStateCode | null) => void;
}

/** Progress of each state on a map. Choosing one shows its figures under it. */
function StateMap({ states, selected, onSelect }: IStateMapProps) {
  const data = useMemo(
    () => Object.fromEntries(states.map(state => [state.code, percentOf(state)])),
    [states],
  );
  const state = states.find(({ code }) => code === selected);
  const handleClear = () => onSelect(null);

  return (
    <Card className='min-w-0 gap-4 p-5'>
      <SectionTitle>Progress by state</SectionTitle>
      <IndiaMap
        label='Enrolled, as a share of the target'
        data={data}
        thresholds={STEPS}
        formatValue={formatPercent}
        noDataLabel='Not reported'
        selected={selected}
        onSelect={onSelect}
        className='mx-auto w-full max-w-md'
      />
      <div className='flex min-h-11 flex-wrap items-center justify-between gap-2'>
        <Body2 role='status' className='m-0 text-neutral-700'>
          {state
            ? `${state.name}: ${formatCount(state.enrolled)} of ${formatCount(state.target)} enrolled (${percentOf(state)}%)`
            : selected
              ? 'This state has not reported yet.'
              : 'Choose a state to see its figures.'}
        </Body2>
        {selected && (
          <Button variant='text' size='s' onClick={handleClear}>
            Clear
          </Button>
        )}
      </div>
    </Card>
  );
}

export { StateMap };
