import { ComponentProps, ReactNode } from 'react';

import { PortalShell } from '@/components/blocks/portal-shell/portal-shell';
import { PageHeading } from '@/components/blocks/service-discovery/page-heading';
import { ServiceBreadcrumb } from '@/components/blocks/service-search/service-breadcrumb';
import {
  type IServiceResultsProps,
  ServiceResults,
} from '@/components/blocks/service-search/service-results';

import type { IServicePageProps } from '@/components/blocks/service-search/types';

interface IServiceCategoryPageProps extends IServicePageProps, Omit<IServiceResultsProps, 'query'> {
  /** Heading, such as "Health services". */
  title: string;
  description?: string;
  icon?: ReactNode;
  /** Pages above this one, then this page without an `href`. */
  breadcrumb?: ComponentProps<typeof ServiceBreadcrumb>['items'];
}

/** The services of one category, with chips, filters, sorting and pages. */
function ServiceCategoryPage({
  header,
  footer,
  title,
  description,
  icon,
  breadcrumb,
  ...results
}: IServiceCategoryPageProps) {
  return (
    <PortalShell header={header} footer={footer}>
      {breadcrumb && <ServiceBreadcrumb items={breadcrumb} />}
      <div className='flex flex-col gap-8'>
        <PageHeading title={title} description={description} icon={icon} />
        <ServiceResults {...results} />
      </div>
    </PortalShell>
  );
}

export type { IServiceCategoryPageProps };
export { ServiceCategoryPage };
