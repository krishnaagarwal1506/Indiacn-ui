'use client';

import { useMemo } from 'react';

import { Card } from '@/components/ui/card';
import { Chart } from '@/components/ui/chart';

import type { IGrievanceCategory } from '@/components/blocks/grievance-dashboard/types';

// One series, named by the title, so it needs no legend.
const OPTIONS = { indexAxis: 'y' as const, plugins: { legend: { display: false } } };

/** What the open grievances are about, most common first. */
function CategoryChart({ categories }: { categories: IGrievanceCategory[] }) {
  const data = useMemo(() => {
    const sorted = [...categories].sort((a, b) => b.open - a.open);
    return {
      labels: sorted.map(({ label }) => label),
      datasets: [{ label: 'Open grievances', data: sorted.map(({ open }) => open) }],
    };
  }, [categories]);

  return (
    <Card className='min-w-0 p-5'>
      <Chart
        type='bar'
        data={data}
        options={OPTIONS}
        title='Open grievances by subject'
        summary='Number of open grievances on each subject, most common first.'
        height={320}
      />
    </Card>
  );
}

export { CategoryChart };
