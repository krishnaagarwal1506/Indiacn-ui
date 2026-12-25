import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { Card } from '@/components/ui/card';
import { Link } from '@/components/ui/link';
import { Tag } from '@/components/ui/tag';
import { Body2, Label2 } from '@/components/ui/typography';

import type { IEscalatedGrievance } from '@/components/blocks/grievance-dashboard/types';

/** `1 day over`, `6 days over`. */
const formatOver = (days: number) => `${days} ${days === 1 ? 'day' : 'days'} over`;

/** Grievances past their time limit, the latest first. */
function EscalationList({ grievances }: { grievances: IEscalatedGrievance[] }) {
  const sorted = [...grievances].sort((a, b) => b.daysOver - a.daysOver);

  return (
    <Card className='min-w-0 gap-4 p-5'>
      <SectionTitle>Needs a decision now</SectionTitle>
      {sorted.length === 0 ? (
        <Body2 className='m-0 text-neutral-700'>Nothing is past its time limit.</Body2>
      ) : (
        <ul className='m-0 flex list-none flex-col divide-y divide-neutral-100 p-0'>
          {sorted.map(({ id, subject, office, daysOver, level, href }) => (
            <li
              key={id}
              className='flex flex-wrap items-start justify-between gap-2 py-3 first:pt-0 last:pb-0'
            >
              <div className='flex min-w-0 flex-col gap-0.5'>
                <Link href={href}>{subject}</Link>
                <Body2 className='m-0 text-neutral-700'>
                  {id} · {office}
                </Body2>
                <Label2 className='text-neutral-700'>{level}</Label2>
              </div>
              <Tag color='error' size='s'>
                {formatOver(daysOver)}
              </Tag>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export { EscalationList };
