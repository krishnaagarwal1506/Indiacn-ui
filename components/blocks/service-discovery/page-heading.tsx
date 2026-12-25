import { ReactNode } from 'react';

import { PageTitle } from '@/components/blocks/portal-shell/titles';
import { Body1 } from '@/components/ui/typography';

interface IPageHeadingProps {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  children?: ReactNode;
}

/** Icon, `h1` and line of text at the top of a category or service. */
function PageHeading({ title, description, icon, children }: IPageHeadingProps) {
  return (
    <div className='flex items-start gap-4'>
      {icon && (
        <div
          aria-hidden
          className='bg-primary-100 text-primary mobile:hidden flex size-14 shrink-0 items-center justify-center rounded-xl [&>svg]:size-7'
        >
          {icon}
        </div>
      )}
      <div className='flex min-w-0 flex-col items-start gap-1'>
        <PageTitle className='wrap-anywhere'>{title}</PageTitle>
        {description && <Body1 className='text-neutral-700'>{description}</Body1>}
        {children}
      </div>
    </div>
  );
}

export { PageHeading };
