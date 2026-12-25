import { PageSection } from '@/components/blocks/portal-shell/page-section';
import { SubsectionTitle } from '@/components/blocks/portal-shell/titles';
import { Card } from '@/components/ui/card';
import { Body2, Label2 } from '@/components/ui/typography';

import type { IPlace } from '@/components/blocks/district-website/types';

/** Places to visit in the district. The whole card opens the place. */
function Places({ places }: { places: IPlace[] }) {
  return (
    <PageSection title='Places to visit' className='bg-neutral-0'>
      <ul role='list' className='m-0 grid list-none gap-4 p-0 md:grid-cols-3'>
        {places.map(({ title, description, href, distance, image }) => (
          <li key={title}>
            <Card className='has-[a:focus-visible]:shadow-focus-ring hover:border-primary-300 relative h-full gap-0 overflow-hidden p-0'>
              {image}
              <div className='flex flex-col gap-1 p-4'>
                <SubsectionTitle>
                  <a
                    href={href}
                    className='text-neutral no-underline after:absolute after:inset-0 focus-visible:outline-hidden'
                  >
                    {title}
                  </a>
                </SubsectionTitle>
                <Body2 className='m-0 text-neutral-700'>{description}</Body2>
                <Label2 className='text-neutral-700'>{distance}</Label2>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </PageSection>
  );
}

export { Places };
