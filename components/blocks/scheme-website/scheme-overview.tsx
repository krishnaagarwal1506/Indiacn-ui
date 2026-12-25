import { CircleCheck, FileText, HandCoins, type LucideIcon } from 'lucide-react';

import { PageSection } from '@/components/blocks/portal-shell/page-section';
import { SubsectionTitle } from '@/components/blocks/portal-shell/titles';
import { Card } from '@/components/ui/card';
import { Body2 } from '@/components/ui/typography';

interface ISchemeOverviewProps {
  benefits: string[];
  eligibility: string[];
  documents: string[];
}

/** A card with a short list of points. */
function PointsCard({
  title,
  icon: Icon,
  points,
}: {
  title: string;
  icon: LucideIcon;
  points: string[];
}) {
  return (
    <Card className='h-full gap-3 p-6'>
      <Icon aria-hidden className='text-primary size-7' />
      <SubsectionTitle>{title}</SubsectionTitle>
      <ul className='m-0 flex list-disc flex-col gap-2 ps-5'>
        {points.map(point => (
          <li key={point} className='marker:text-primary'>
            <Body2 className='m-0 text-neutral-700'>{point}</Body2>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/** What people get, who can apply and what they need. */
function SchemeOverview({ benefits, eligibility, documents }: ISchemeOverviewProps) {
  return (
    <PageSection title='The scheme in short' className='bg-neutral-0'>
      <div className='grid gap-4 md:grid-cols-3'>
        <PointsCard title='What you get' icon={HandCoins} points={benefits} />
        <PointsCard title='Who can apply' icon={CircleCheck} points={eligibility} />
        <PointsCard title='What you need' icon={FileText} points={documents} />
      </div>
    </PageSection>
  );
}

export { SchemeOverview };
