'use client';

import { useMemo } from 'react';

import { Card } from '@/components/ui/card';
import { Chart } from '@/components/ui/chart';

import type { IFundMonth } from '@/components/blocks/fund-dashboard/types';

/** Money released and used in each month. */
function SpendingChart({ months }: { months: IFundMonth[] }) {
  const data = useMemo(
    () => ({
      labels: months.map(({ label }) => label),
      datasets: [
        { label: 'Released', data: months.map(({ released }) => released) },
        { label: 'Used', data: months.map(({ used }) => used) },
      ],
    }),
    [months],
  );

  return (
    <Card className='min-w-0 p-5'>
      <Chart
        type='bar'
        data={data}
        title='Released and used (₹ crore)'
        summary='Money released and used in each month, in crore rupees.'
        height={300}
      />
    </Card>
  );
}

export { SpendingChart };
