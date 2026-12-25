'use client';

import { SubsectionTitle } from '@/components/blocks/portal-shell/titles';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tag } from '@/components/ui/tag';
import { Body2 } from '@/components/ui/typography';

import type { IBookingProvider } from '@/components/blocks/consultation-booking/types';
import type { ITimeSlotDay } from '@/components/ui/time-slot';

/** Free places over the days on offer. */
const countSlots = (days: ITimeSlotDay[]) =>
  days.reduce(
    (total, { closed, slots = [] }) =>
      closed ? total : total + slots.filter(({ available }) => available > 0).length,
    0,
  );

/** First letters of the last two words of a name. */
const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .slice(-2)
    .map(word => word[0])
    .join('');

interface IProviderCardProps {
  provider: IBookingProvider;
  onSelect: (provider: IBookingProvider) => void;
}

/** One person to book, with the number of free slots. */
function ProviderCard({ provider, onSelect }: IProviderCardProps) {
  const { name, speciality, experience, languages, days } = provider;
  const free = countSlots(days);
  return (
    <Card className='mobile:flex-wrap flex-row items-center gap-4 p-4'>
      <div aria-hidden className='mobile:hidden'>
        <Avatar size='l'>
          <AvatarFallback>{initialsOf(name)}</AvatarFallback>
        </Avatar>
      </div>
      <div className='flex min-w-0 flex-1 basis-60 flex-col gap-1'>
        <div className='flex flex-wrap items-center gap-x-3 gap-y-1'>
          <SubsectionTitle>{name}</SubsectionTitle>
          <Tag size='s' color={free > 0 ? 'success' : 'neutral'}>
            {free === 0 ? 'No slots' : `${free} ${free === 1 ? 'slot' : 'slots'}`}
          </Tag>
        </div>
        <Body2 className='text-neutral-700'>
          {[speciality, experience].filter(Boolean).join(' · ')}
        </Body2>
        {languages && languages.length > 0 && (
          <Body2 className='text-neutral-700'>{`Languages: ${languages.join(', ')}`}</Body2>
        )}
      </div>
      <Button
        disabled={free === 0}
        aria-label={`Select ${name}`}
        className='mobile:w-full mobile:min-h-11'
        onClick={onSelect.bind(null, provider)}
      >
        Select
      </Button>
    </Card>
  );
}

export { ProviderCard };
