'use client';

import { CalendarDays } from 'lucide-react';
import { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { ConsentItem } from '@/components/ui/consent-item';
import { Label2 } from '@/components/ui/typography';

import type { IConsentDetail } from '@/components/blocks/consent-capture/types';

/** Purpose, receiver, retention and so on, under an item. */
function ConsentDetails({ details }: { details: IConsentDetail[] }) {
  return (
    <dl className='m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1'>
      {details.map(({ label, value }) => (
        <div key={label} className='col-span-full grid grid-cols-subgrid'>
          <dt>
            <Label2 className='font-normal tracking-normal text-neutral-700'>{label}</Label2>
          </dt>
          <dd className='m-0'>
            <Label2 className='text-neutral tracking-normal'>{value}</Label2>
          </dd>
        </div>
      ))}
    </dl>
  );
}

interface IConsentValidityProps {
  validUntil: ReactNode;
  note?: string;
  onEdit?: () => void;
}

/** The "Consent validity date" row. */
function ConsentValidity({ validUntil, note, onEdit }: IConsentValidityProps) {
  return (
    <ConsentItem
      icon={<CalendarDays />}
      title={note ? `Consent validity date (${note})` : 'Consent validity date'}
      description={validUntil}
      end={
        onEdit && (
          <Button
            size='s'
            variant='text'
            className='mobile:min-h-11'
            aria-label='Edit consent validity date'
            onClick={onEdit}
          >
            Edit
          </Button>
        )
      }
    />
  );
}

export { ConsentDetails, ConsentValidity };
