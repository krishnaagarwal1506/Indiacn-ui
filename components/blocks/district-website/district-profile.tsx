import { ReactNode } from 'react';

import { PageSection } from '@/components/blocks/portal-shell/page-section';
import { Card } from '@/components/ui/card';
import { Body1, Body2, Label1 } from '@/components/ui/typography';

import type { IDistrictFact } from '@/components/blocks/district-website/types';

interface IDistrictProfileProps {
  title: string;
  /** What the district is known for. */
  children: ReactNode;
  facts: IDistrictFact[];
  /** Source and date of the facts. */
  note?: string;
}

/** A short text about the district beside its key facts. */
function DistrictProfile({ title, children, facts, note }: IDistrictProfileProps) {
  return (
    <PageSection title={title} className='bg-neutral-0'>
      <div className='grid gap-8 lg:grid-cols-2'>
        <Body1 className='m-0 text-neutral-700'>{children}</Body1>
        <div className='flex flex-col gap-3'>
          <dl className='m-0 grid grid-cols-2 gap-3'>
            {facts.map(({ label, value }) => (
              <Card key={label} className='flex-col-reverse justify-end gap-0.5 p-4'>
                <dt>
                  <Body2 className='m-0 text-neutral-700'>{label}</Body2>
                </dt>
                <dd className='m-0'>
                  <Label1 className='text-primary-800 text-xl leading-7 font-semibold'>
                    {value}
                  </Label1>
                </dd>
              </Card>
            ))}
          </dl>
          {note && <Body2 className='m-0 text-neutral-700'>{note}</Body2>}
        </div>
      </div>
    </PageSection>
  );
}

export { DistrictProfile };
