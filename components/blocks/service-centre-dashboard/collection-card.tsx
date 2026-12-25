import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { Card } from '@/components/ui/card';
import { Body2 } from '@/components/ui/typography';

import type { ICollection } from '@/components/blocks/service-centre-dashboard/types';

/** `1250` as `₹1,250`. */
const formatRupees = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

/** Fees taken today for each service, to match against the cash box. */
function CollectionCard({ collections }: { collections: ICollection[] }) {
  const total = collections.reduce((sum, { amount }) => sum + amount, 0);

  return (
    <Card className='min-w-0 gap-4 p-5'>
      <SectionTitle>Fees collected today</SectionTitle>
      <dl className='m-0 flex flex-col divide-y divide-neutral-100'>
        {collections.map(({ id, service, count, amount }) => (
          <div key={id} className='flex items-baseline justify-between gap-4 py-3'>
            <dt>
              <Body2 className='text-neutral m-0'>
                {service} × {count}
              </Body2>
            </dt>
            <dd className='m-0'>
              <Body2 className='text-neutral m-0 tabular-nums'>{formatRupees(amount)}</Body2>
            </dd>
          </div>
        ))}
        <div className='flex items-baseline justify-between gap-4 pt-3'>
          <dt>
            <Body2 className='text-neutral m-0 font-semibold'>Total</Body2>
          </dt>
          <dd className='m-0'>
            <Body2 className='text-neutral m-0 font-semibold tabular-nums'>
              {formatRupees(total)}
            </Body2>
          </dd>
        </div>
      </dl>
    </Card>
  );
}

export { CollectionCard };
