import { ReactNode } from 'react';

import { PageTitle } from '@/components/blocks/portal-shell/titles';
import { Body2 } from '@/components/ui/typography';

interface IPageHeadingProps {
  title: ReactNode;
  description?: ReactNode;
  /** Buttons or filters at the end of the row. */
  actions?: ReactNode;
}

/** The top of a page: its `h1`, a line of text and its actions. */
function PageHeading({ title, description, actions }: IPageHeadingProps) {
  return (
    <div className='flex flex-wrap items-end justify-between gap-4'>
      <div className='flex min-w-0 flex-col gap-1'>
        <PageTitle>{title}</PageTitle>
        {description && <Body2 className='m-0 text-neutral-700'>{description}</Body2>}
      </div>
      {actions}
    </div>
  );
}

export { PageHeading };
