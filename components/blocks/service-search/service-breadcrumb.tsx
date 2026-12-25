import { ChevronRight } from 'lucide-react';
import { Fragment } from 'react';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

interface IServiceBreadcrumbProps {
  /** Pages above this one, then this page without an `href`. */
  items: { label: string; href?: string }[];
}

/** Breadcrumb of a service page. */
function ServiceBreadcrumb({ items }: IServiceBreadcrumbProps) {
  return (
    <Breadcrumb className='mb-6'>
      <BreadcrumbList>
        {items.map(({ label, href }, index) => (
          <Fragment key={label}>
            {index > 0 && (
              <BreadcrumbSeparator>
                <ChevronRight className='rtl:rotate-180' />
              </BreadcrumbSeparator>
            )}
            <BreadcrumbItem>
              {href ? (
                <BreadcrumbLink href={href}>{label}</BreadcrumbLink>
              ) : (
                <BreadcrumbPage>{label}</BreadcrumbPage>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export { ServiceBreadcrumb };
