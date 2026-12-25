'use client';

import { ArrowRight } from 'lucide-react';
import { ComponentProps, ReactNode, useId } from 'react';

import { SectionTitle, SubsectionTitle } from '@/components/blocks/portal-shell/titles';
import { Card } from '@/components/ui/card';
import { Link } from '@/components/ui/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Body2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * "Our services" with one tab per category, after UX4G's website template 1,
 * redrawn with 3.4 tokens. The tabs wrap on small screens, so none of them is
 * hidden past the edge.
 */

interface IMinistryService {
  title: string;
  href: string;
  icon: ReactNode;
  description?: string;
}

interface IMinistryServiceGroup {
  id: string;
  title: string;
  services: IMinistryService[];
}

interface IMinistryServicesProps extends Omit<ComponentProps<'section'>, 'title'> {
  /** Services by category. A single group is shown without tabs. */
  groups: IMinistryServiceGroup[];
  title?: ReactNode;
  description?: ReactNode;
  /** Page with every service. */
  allServicesHref?: string;
}

/** Cards of one category. The whole card opens the service. */
function ServiceGrid({ services }: { services: IMinistryService[] }) {
  return (
    <ul role='list' className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
      {services.map(({ title, href, icon, description }) => (
        <li key={title}>
          <Card className='has-[a:focus-visible]:shadow-focus-ring hover:border-primary-300 hover:shadow-l2 mobile:flex-row mobile:gap-4 relative h-full gap-3 overflow-visible p-4 transition-shadow motion-reduce:transition-none'>
            <div
              aria-hidden
              className='bg-primary-50 text-primary-800 flex size-12 shrink-0 items-center justify-center rounded-lg [&>svg]:size-6'
            >
              {icon}
            </div>
            <div className='flex min-w-0 flex-col gap-1'>
              <SubsectionTitle>
                <a
                  href={href}
                  className='text-neutral no-underline after:absolute after:inset-0 after:rounded-md focus-visible:outline-hidden'
                >
                  {title}
                </a>
              </SubsectionTitle>
              {description && <Body2 className='text-neutral-700'>{description}</Body2>}
            </div>
          </Card>
        </li>
      ))}
    </ul>
  );
}

/** Services of the ministry, by category. */
function MinistryServices({
  className,
  groups,
  title = 'Our services',
  description,
  allServicesHref,
  ...props
}: IMinistryServicesProps) {
  const id = useId();

  return (
    <section aria-labelledby={id} className={cn('bg-neutral-0 w-full', className)} {...props}>
      <div className='mobile:px-4 mobile:py-8 mx-auto flex max-w-[75rem] flex-col gap-6 px-6 py-12'>
        <div className='flex flex-wrap items-end justify-between gap-3'>
          <div className='flex min-w-0 flex-col gap-1'>
            <SectionTitle id={id} className='text-2xl leading-8'>
              {title}
            </SectionTitle>
            {description && <Body2 className='text-neutral-700'>{description}</Body2>}
          </div>
          {allServicesHref && (
            <Link
              href={allServicesHref}
              suffixIcon={<ArrowRight aria-hidden />}
              className='mobile:min-h-11'
            >
              View all services
            </Link>
          )}
        </div>
        {groups.length > 1 ? (
          <Tabs variant='pill' defaultValue={groups[0].id}>
            <TabsList aria-labelledby={id} className='flex-wrap'>
              {groups.map(group => (
                <TabsTrigger key={group.id} value={group.id} className='mobile:h-11 mobile:px-4'>
                  {group.title}
                </TabsTrigger>
              ))}
            </TabsList>
            {groups.map(group => (
              <TabsContent key={group.id} value={group.id}>
                <ServiceGrid services={group.services} />
              </TabsContent>
            ))}
          </Tabs>
        ) : (
          groups.map(group => <ServiceGrid key={group.id} services={group.services} />)
        )}
      </div>
    </section>
  );
}

export type { IMinistryService, IMinistryServiceGroup, IMinistryServicesProps };
export { MinistryServices };
