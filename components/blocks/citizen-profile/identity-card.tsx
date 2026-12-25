import { ProfileCard, ProfileDetails } from '@/components/blocks/citizen-profile/profile-card';
import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { Link } from '@/components/ui/link';
import { Body2 } from '@/components/ui/typography';

interface IIdentityCardProps {
  title: string;
  /** Where the details come from, and where they can be changed. */
  note: string;
  /** Pass the Aadhaar number masked. */
  items: { label: string; value: string }[];
  action?: { label: string; href: string };
}

/** Details that cannot be changed here. */
function IdentityCard({ title, note, items, action }: IIdentityCardProps) {
  return (
    <ProfileCard>
      <div className='flex flex-col gap-1'>
        <SectionTitle>{title}</SectionTitle>
        <Body2 className='m-0 text-neutral-700'>{note}</Body2>
      </div>
      <ProfileDetails items={items} />
      {action && (
        <Link href={action.href} external size='s' className='mobile:min-h-11'>
          {action.label}
        </Link>
      )}
    </ProfileCard>
  );
}

export type { IIdentityCardProps };
export { IdentityCard };
