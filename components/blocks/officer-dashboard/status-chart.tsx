'use client';

import { useMemo } from 'react';

import { Card } from '@/components/ui/card';
import { Chart } from '@/components/ui/chart';

import type { IStatusCount } from '@/components/blocks/officer-dashboard/types';

// One series, named by the title, so it needs no legend.
const OPTIONS = { indexAxis: 'y' as const, plugins: { legend: { display: false } } };

/** How many applications are in each status. */
function StatusChart({ counts }: { counts: IStatusCount[] }) {
  const data = useMemo(
    () => ({
      labels: counts.map(({ label }) => label),
      datasets: [{ label: 'Applications', data: counts.map(({ count }) => count) }],
    }),
    [counts],
  );

  return (
    <Card className='min-w-0 p-5'>
      <Chart
        type='bar'
        data={data}
        options={OPTIONS}
        title='Applications by status'
        summary='Number of applications in each status.'
        height={260}
      />
    </Card>
  );
}

export { StatusChart };
