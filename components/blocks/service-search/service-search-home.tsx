import { ReactNode } from 'react';

import { PortalShell } from '@/components/blocks/portal-shell/portal-shell';
import { PageTitle, SectionTitle } from '@/components/blocks/portal-shell/titles';
import { ServiceCardSection } from '@/components/blocks/service-search/service-card';
import { ServiceCategoryGrid } from '@/components/blocks/service-search/service-category-grid';
import {
  type IServiceSearchBoxProps,
  ServiceSearchBox,
} from '@/components/blocks/service-search/service-search-box';
import { Button } from '@/components/ui/button';
import { Body1, Body2, Label2 } from '@/components/ui/typography';

import type {
  IService,
  IServiceCategory,
  IServicePageProps,
} from '@/components/blocks/service-search/types';

interface IServicePromo {
  title: string;
  description: string;
  actionLabel: string;
  href: string;
  /** Short line above the title, such as "Featured scheme". */
  eyebrow?: string;
}

interface IServiceSearchHomeProps extends IServicePageProps {
  search: IServiceSearchBoxProps;
  categories: IServiceCategory[];
  popular: IService[];
  title?: string;
  description?: string;
  /** Scheme to promote under the categories. */
  featured?: IServicePromo;
  /** Card at the end of the page, such as an eligibility quiz. */
  help?: IServicePromo;
  /** Sections between the popular services and `help`. */
  children?: ReactNode;
}

/** Start of a service portal: search, categories, a featured scheme and popular services. */
function ServiceSearchHome({
  header,
  footer,
  search,
  categories,
  popular,
  title = 'Find any government service',
  description = 'Search services, schemes and certificates',
  featured,
  help,
  children,
}: IServiceSearchHomeProps) {
  return (
    <PortalShell header={header} footer={footer} mainClassName='flex flex-col gap-10'>
      <div className='mx-auto flex w-full max-w-[50rem] flex-col gap-6 py-4 text-center'>
        <div className='flex flex-col gap-2'>
          <PageTitle>{title}</PageTitle>
          <Body1 className='text-neutral-700'>{description}</Body1>
        </div>
        <ServiceSearchBox {...search} />
      </div>
      <ServiceCategoryGrid categories={categories} />
      {featured && (
        <section className='bg-primary-50 border-primary-100 mobile:p-4 mobile:flex-col mobile:items-start flex items-center justify-between gap-6 rounded-xl border p-6'>
          <div className='flex min-w-0 flex-col gap-2'>
            {featured.eyebrow && (
              <Label2 className='text-neutral-700 uppercase'>{featured.eyebrow}</Label2>
            )}
            <SectionTitle>{featured.title}</SectionTitle>
            <Body2 className='text-neutral-700'>{featured.description}</Body2>
          </div>
          <Button asChild className='mobile:min-h-11 shrink-0'>
            <a href={featured.href}>{featured.actionLabel}</a>
          </Button>
        </section>
      )}
      <ServiceCardSection title='Popular services' services={popular} />
      {children}
      {help && (
        <section className='bg-neutral-0 flex flex-col items-center gap-2 rounded-xl border border-neutral-100 p-6 text-center'>
          <SectionTitle>{help.title}</SectionTitle>
          <Body2 className='text-neutral-700'>{help.description}</Body2>
          <Button asChild variant='outline' className='mobile:min-h-11 mt-2'>
            <a href={help.href}>{help.actionLabel}</a>
          </Button>
        </section>
      )}
    </PortalShell>
  );
}

export type { IServicePromo, IServiceSearchHomeProps };
export { ServiceSearchHome };
