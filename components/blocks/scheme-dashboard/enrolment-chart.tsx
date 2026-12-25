'use client';

import { useMemo } from 'react';

import { Card } from '@/components/ui/card';
import { Chart } from '@/components/ui/chart';

import type { IEnrolmentMonth } from '@/components/blocks/scheme-dashboard/types';

/** People enrolled so far against the plan, month by month. */
function EnrolmentChart({ months }: { months: IEnrolmentMonth[] }) {
  const data = useMemo(
    () => ({
      labels: months.map(({ label }) => label),
      datasets: [
        { label: 'Enrolled', data: months.map(({ enrolled }) => enrolled) },
        // Dashed, so the lines can be told apart without colour.
        { label: 'Planned', data: months.map(({ planned }) => planned), borderDash: [8, 6] },
      ],
    }),
    [months],
  );

  return (
    <Card className='min-w-0 p-5'>
      <Chart
        type='line'
        data={data}
        title='Enrolment against plan (lakh)'
        summary='Total people enrolled by the end of each month, and the planned total, in lakh.'
        height={320}
      />
    </Card>
  );
}

export { EnrolmentChart };
