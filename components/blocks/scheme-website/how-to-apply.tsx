import { ReactNode } from 'react';

import { PageSection } from '@/components/blocks/portal-shell/page-section';
import { SubsectionTitle } from '@/components/blocks/portal-shell/titles';
import { Body2 } from '@/components/ui/typography';

import type { ISchemeStep } from '@/components/blocks/scheme-website/types';

interface IHowToApplyProps {
  steps: ISchemeStep[];
  /** Button under the steps. */
  action?: ReactNode;
}

/** The way from checking to payment, in numbered steps. */
function HowToApply({ steps, action }: IHowToApplyProps) {
  return (
    <PageSection title='How to apply'>
      <ol role='list' className='m-0 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-4'>
        {steps.map(({ title, description }, index) => (
          <li key={title} className='flex flex-col gap-2'>
            <div className='bg-primary text-primary-foreground flex size-10 items-center justify-center rounded-full font-semibold'>
              {index + 1}
            </div>
            <SubsectionTitle>{title}</SubsectionTitle>
            <Body2 className='m-0 text-neutral-700'>{description}</Body2>
          </li>
        ))}
      </ol>
      {action}
    </PageSection>
  );
}

export { HowToApply };
