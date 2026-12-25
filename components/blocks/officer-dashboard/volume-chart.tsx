'use client';

import { useMemo } from 'react';

import { Card } from '@/components/ui/card';
import { Chart } from '@/components/ui/chart';

import type { IVolumePoint } from '@/components/blocks/officer-dashboard/types';

/** Applications received and decided in each period, oldest first. */
function VolumeChart({ volume }: { volume: IVolumePoint[] }) {
  const data = useMemo(
    () => ({
      labels: volume.map(({ label }) => label),
      datasets: [
        { label: 'Received', data: volume.map(({ received }) => received) },
        // Dashed, so the lines can be told apart without colour.
        { label: 'Decided', data: volume.map(({ decided }) => decided), borderDash: [8, 6] },
      ],
    }),
    [volume],
  );

  return (
    <Card className='min-w-0 p-5'>
      <Chart
        type='line'
        data={data}
        title='Applications over time'
        summary='Applications received and decided in each period.'
        height={260}
      />
    </Card>
  );
}

export { VolumeChart };
