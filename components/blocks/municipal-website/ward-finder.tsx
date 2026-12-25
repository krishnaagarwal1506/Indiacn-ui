'use client';

import { ChangeEvent, useState } from 'react';

import { PageSection } from '@/components/blocks/portal-shell/page-section';
import { SubsectionTitle } from '@/components/blocks/portal-shell/titles';
import { Card } from '@/components/ui/card';
import { FormField } from '@/components/ui/form-field';
import { Link } from '@/components/ui/link';
import { Select } from '@/components/ui/select';
import { Body2, Label2 } from '@/components/ui/typography';

import type { IWard } from '@/components/blocks/municipal-website/types';

/** Who to call and when water and waste vans come, for the area someone lives in. */
function WardFinder({ wards }: { wards: IWard[] }) {
  const [value, setValue] = useState('');
  // An area name can be used in two wards, so the option holds both.
  const [wardId, area] = value.split('|');
  const ward = wards.find(({ id }) => id === wardId);
  const options = wards
    .flatMap(({ id, areas }) => areas.map(name => ({ value: `${id}|${name}`, name })))
    .sort((a, b) => a.name.localeCompare(b.name));
  const handleArea = (event: ChangeEvent<HTMLSelectElement>) => setValue(event.target.value);

  const details = ward && [
    { label: 'Councillor', value: ward.councillor },
    { label: 'Ward office', value: ward.office },
    { label: 'Water supply', value: ward.water },
    { label: 'Waste collection', value: ward.collection },
  ];

  return (
    <PageSection
      title='Your ward'
      description='Choose your area to see your ward office and timings.'
    >
      <Card className='gap-6 p-6'>
        <div className='max-w-md'>
          <FormField label='Area'>
            <Select value={value} onChange={handleArea}>
              <option value=''>Choose an area</option>
              {options.map(option => (
                <option key={option.value} value={option.value}>
                  {option.name}
                </option>
              ))}
            </Select>
          </FormField>
        </div>
        <div role='status' className='empty:-mt-6'>
          {ward && details && (
            <div className='flex flex-col gap-4'>
              <div className='flex flex-col gap-1'>
                <SubsectionTitle>{ward.name}</SubsectionTitle>
                <Body2 className='m-0 text-neutral-700'>{area} is in this ward.</Body2>
              </div>
              <dl className='m-0 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
                {details.map(({ label, value: text }) => (
                  <div key={label} className='flex flex-col gap-0.5'>
                    <dt>
                      <Label2 className='text-neutral-700'>{label}</Label2>
                    </dt>
                    <dd className='m-0'>
                      <Body2 className='text-neutral m-0'>{text}</Body2>
                    </dd>
                  </div>
                ))}
              </dl>
              <Link href={`tel:${ward.phone.replace(/\s/g, '')}`} className='self-start'>
                Call the ward office: {ward.phone}
              </Link>
            </div>
          )}
        </div>
      </Card>
    </PageSection>
  );
}

export { WardFinder };
