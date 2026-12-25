import { Check } from 'lucide-react';

import { ProfileCard } from '@/components/blocks/citizen-profile/profile-card';
import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tag } from '@/components/ui/tag';

interface ICitizen {
  name: string;
  initials: string;
  photo?: string;
  /** Checks already done, such as "Mobile verified". */
  verifications?: string[];
}

/** Photo, name and the checks already done. */
function ProfileSummary({ citizen }: { citizen: ICitizen }) {
  return (
    <ProfileCard className='flex-row flex-wrap items-center'>
      <Avatar size='2xl' aria-hidden>
        {citizen.photo && <AvatarImage src={citizen.photo} alt='' />}
        <AvatarFallback>{citizen.initials}</AvatarFallback>
      </Avatar>
      <div className='flex min-w-0 flex-[1_1_12rem] flex-col gap-2'>
        <SectionTitle>{citizen.name}</SectionTitle>
        <div className='flex flex-wrap gap-2'>
          {citizen.verifications?.map(verification => (
            <Tag key={verification} size='s' color='success'>
              <Check aria-hidden />
              {verification}
            </Tag>
          ))}
        </div>
      </div>
    </ProfileCard>
  );
}

export type { ICitizen };
export { ProfileSummary };
