'use client';

import { ComponentProps, useId } from 'react';

import { SectionTitle, SubsectionTitle } from '@/components/blocks/portal-shell/titles';
import { formatFee } from '@/components/blocks/service-search/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Link } from '@/components/ui/link';
import { Body2, Label1 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

import type { IService } from '@/components/blocks/service-search/types';

/** Fee and delivery time, or the benefit of a scheme, on one line. */
function ServiceFacts({ fee, time, benefit }: Pick<IService, 'fee' | 'time' | 'benefit'>) {
  return (
    <Body2 className='text-neutral-700'>
      {formatFee(fee)} <Label1 aria-hidden>·</Label1> {benefit ?? time}
    </Body2>
  );
}

/** Link that starts an application, named after its service. */
function ApplyLink({
  service: { name, applyHref },
  className,
}: {
  service: IService;
  className?: string;
}) {
  return (
    <Button asChild variant='outline' size='s' className={cn('mobile:min-h-11', className)}>
      <a href={applyHref} aria-label={`Apply for ${name}`}>
        Apply
      </a>
    </Button>
  );
}

/** One service as a card: name, department, fee, time and Apply. */
function ServiceCard({ service }: { service: IService }) {
  return (
    <Card className='h-full gap-4 p-4'>
      <div className='flex flex-1 flex-col gap-1'>
        <SubsectionTitle>
          <Link href={service.href} color='neutral' className='text-neutral'>
            {service.name}
          </Link>
        </SubsectionTitle>
        <Body2 className='text-neutral-700'>{service.department}</Body2>
        <ServiceFacts {...service} />
      </div>
      <ApplyLink service={service} className='self-start' />
    </Card>
  );
}

interface IServiceCardSectionProps extends Omit<ComponentProps<'section'>, 'title'> {
  title: string;
  services: IService[];
  description?: string;
}

/** A titled grid of service cards, such as "Popular services". */
function ServiceCardSection({
  className,
  title,
  description,
  services,
  ...props
}: IServiceCardSectionProps) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className={cn('flex flex-col gap-4', className)} {...props}>
      <div className='flex flex-col gap-1'>
        <SectionTitle id={titleId}>{title}</SectionTitle>
        {description && <Body2 className='text-neutral-700'>{description}</Body2>}
      </div>
      <ul className='m-0 grid list-none gap-4 p-0 sm:grid-cols-2 xl:grid-cols-4'>
        {services.map(service => (
          <li key={service.id}>
            <ServiceCard service={service} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export { ApplyLink, ServiceCard, ServiceCardSection };
