import { TrackerCard } from '@/components/blocks/application-tracker/tracker-card';
import { TrackerFacts } from '@/components/blocks/application-tracker/tracker-facts';
import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { Link } from '@/components/ui/link';
import { Body2 } from '@/components/ui/typography';

import type { IGrievanceOfficer } from '@/components/blocks/grievance-tracker/types';

interface IOfficerCardProps {
  officer: IGrievanceOfficer;
}

/** The officer by designation, with the office and its contact. */
function OfficerCard({ officer }: IOfficerCardProps) {
  const { role, office, contact, contactHref, since, note } = officer;

  return (
    <TrackerCard>
      <div className='flex flex-col gap-1'>
        <SectionTitle className='text-base'>Assigned officer</SectionTitle>
        <Body2 className='text-neutral m-0 font-semibold'>{role}</Body2>
        <Body2 className='m-0 text-neutral-700'>{office}</Body2>
      </div>
      <TrackerFacts
        facts={[
          {
            label: 'Office contact',
            value:
              contact && contactHref ? (
                <Link size='s' underline='always' href={contactHref}>
                  {contact}
                </Link>
              ) : (
                contact
              ),
          },
          { label: 'Handling since', value: since },
        ]}
      />
      {note && <Body2 className='m-0 text-neutral-700'>{note}</Body2>}
    </TrackerCard>
  );
}

export { OfficerCard };
