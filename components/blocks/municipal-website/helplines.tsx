import { Phone } from 'lucide-react';

import { PageSection } from '@/components/blocks/portal-shell/page-section';
import { Card } from '@/components/ui/card';
import { Body2, Label1 } from '@/components/ui/typography';

import type { IHelpline } from '@/components/blocks/municipal-website/types';

/** Numbers to call in an emergency or for a city service. The whole card calls the number. */
function Helplines({ helplines }: { helplines: IHelpline[] }) {
  return (
    <PageSection title='Helplines' className='bg-neutral-0'>
      <ul role='list' className='m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4'>
        {helplines.map(({ label, number, note }) => (
          <li key={label}>
            <Card className='has-[a:focus-visible]:shadow-focus-ring hover:border-primary-300 relative h-full flex-row items-start gap-3 overflow-visible p-4'>
              <Phone aria-hidden className='text-primary mt-1 size-5 shrink-0' />
              <div className='flex min-w-0 flex-col gap-0.5'>
                <Body2 className='m-0 text-neutral-700'>{label}</Body2>
                <a
                  href={`tel:${number.replace(/\s/g, '')}`}
                  aria-label={`Call ${label}, ${number}`}
                  className='text-neutral no-underline after:absolute after:inset-0 after:rounded-md focus-visible:outline-hidden'
                >
                  <Label1 className='text-xl leading-7 font-semibold tabular-nums'>{number}</Label1>
                </a>
                {note && <Body2 className='m-0 text-neutral-700'>{note}</Body2>}
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </PageSection>
  );
}

export { Helplines };
