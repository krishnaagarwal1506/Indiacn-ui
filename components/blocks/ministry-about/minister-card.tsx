import { UserRound } from 'lucide-react';

import { SubsectionTitle } from '@/components/blocks/portal-shell/titles';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { Link } from '@/components/ui/link';
import { Body2 } from '@/components/ui/typography';

import type { IMinister } from '@/components/blocks/ministry-about/types';

/** One minister. */
function MinisterCard({ minister: { name, role, photo, href } }: { minister: IMinister }) {
  return (
    <Card className='mobile:flex-row mobile:text-left h-full items-center gap-4 p-6 text-center'>
      <Avatar size='3xl' className='mobile:size-16'>
        {photo && <AvatarImage src={photo} alt='' />}
        <AvatarFallback>
          <UserRound aria-hidden />
        </AvatarFallback>
      </Avatar>
      <div className='mobile:items-start flex min-w-0 flex-col items-center gap-1'>
        <SubsectionTitle>{name}</SubsectionTitle>
        <Body2 className='text-neutral-700'>{role}</Body2>
        {href && (
          <Link
            href={href}
            size='s'
            aria-label={`View profile of ${name}, ${role}`}
            className='mobile:min-h-11'
          >
            View profile
          </Link>
        )}
      </div>
    </Card>
  );
}

export { MinisterCard };
