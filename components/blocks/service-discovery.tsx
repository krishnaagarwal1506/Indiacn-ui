'use client';

import { BadgeCheck } from 'lucide-react';
import { ComponentProps, ReactNode } from 'react';

import { PageTitle, PortalShell, SectionTitle } from '@/components/blocks/portal-shell';
import {
  formatFee,
  ServiceBreadcrumb,
  ServiceCardSection,
  ServiceResults,
  ServiceSearchHome,
  type IService,
  type IServicePageProps,
  type IServiceResultsProps,
  type IServiceSearchHomeProps,
} from '@/components/blocks/service-search';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Link } from '@/components/ui/link';
import { Tag } from '@/components/ui/tag';
import { Body1, Body2, Label1 } from '@/components/ui/typography';

/*
 * UX4G 3.4 Global Service Discovery: portal home, category directory and service page. Cards,
 * rows and filters come from the service-search block.
 *
 * Departures from 3.4: Overview, Eligibility, Documents and Process are links to sections of one
 * page, where 3.4 styles them as tabs over the same single page; each fact appears once, not
 * in both the overview and its own section; documents and steps are real lists.
 */

/** Sections of the service page. The ids are the hashes in its URL. */
const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'eligibility', label: 'Eligibility' },
  { id: 'documents', label: 'Documents' },
  { id: 'process', label: 'Process' },
];

interface IServiceDiscoveryHomeProps extends Omit<IServiceSearchHomeProps, 'children'> {
  /** Services picked for the signed-in person. */
  recommended?: {
    /** Such as "Recommended for Ramesh Kumar". */
    title: string;
    /** Say what the list is based on. */
    description: string;
    services: IService[];
  };
}

/** Portal home: search, categories, a featured scheme, popular and recommended services. */
function ServiceDiscoveryHome({ recommended, ...props }: IServiceDiscoveryHomeProps) {
  return (
    <ServiceSearchHome {...props}>
      {recommended && <ServiceCardSection {...recommended} />}
    </ServiceSearchHome>
  );
}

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

interface IServiceDocument {
  name: string;
  /** What is accepted, or when it is needed. */
  note?: string;
}

interface IServiceStep {
  title: string;
  description?: string;
}

interface IServiceFee {
  label: string;
  /** Amount in rupees. `0` shows as "Free". */
  amount: number;
}

interface IServiceDetailPageProps extends IServicePageProps {
  service: IService;
  /** What the service is, in a few sentences. */
  about: ReactNode;
  /** One condition per line. */
  eligibility: string[];
  documents: IServiceDocument[];
  steps: IServiceStep[];
  /** Fees that depend on the case. Leave out when `service.fee` says it all. */
  fees?: IServiceFee[];
  /** More about the delivery time, such as "Up to 7 working days if you apply offline". */
  timeNote?: string;
  /** Shows the "Government verified" mark. */
  isVerified?: boolean;
  related?: IService[];
  breadcrumb?: ComponentProps<typeof ServiceBreadcrumb>['items'];
}

/** One titled section of the service page, reachable from the links at the top. */
function DetailSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className='flex flex-col gap-3 border-b border-neutral-100 pb-8 last:border-b-0 last:pb-0'
    >
      <SectionTitle id={id} tabIndex={-1} className='scroll-mt-6 outline-none'>
        {title}
      </SectionTitle>
      {children}
    </section>
  );
}

/** One label and value in the summary card. */
function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className='flex flex-col gap-1'>
      <dt>
        <Body2 className='text-neutral-700'>{label}</Body2>
      </dt>
      <dd className='m-0 flex flex-col gap-1'>{children}</dd>
    </div>
  );
}

/** What a service is, who can use it, what it needs and costs, and the link to apply. */
function ServiceDetailPage({
  header,
  footer,
  service,
  about,
  eligibility,
  documents,
  steps,
  fees,
  timeNote,
  isVerified = false,
  related,
  breadcrumb,
}: IServiceDetailPageProps) {
  return (
    <PortalShell header={header} footer={footer}>
      {breadcrumb && <ServiceBreadcrumb items={breadcrumb} />}
      <div className='flex flex-col gap-10'>
        <PageHeading title={service.name} description={service.department} icon={service.icon}>
          {isVerified && (
            <Tag color='success' className='mt-1'>
              <BadgeCheck aria-hidden className='size-4' />
              Government verified
            </Tag>
          )}
        </PageHeading>
        <div className='grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]'>
          <Card className='gap-5 p-6 lg:sticky lg:top-6 lg:order-last'>
            <SectionTitle>Fee and time</SectionTitle>
            <dl className='m-0 flex flex-col gap-4'>
              <Fact label='Fee'>
                {(fees ?? [{ label: '', amount: service.fee }]).map(({ label, amount }) => (
                  <div key={label} className='flex items-baseline justify-between gap-4'>
                    {label && <Body2 className='text-neutral'>{label}</Body2>}
                    <Label1 className='text-neutral shrink-0 font-semibold'>
                      {formatFee(amount)}
                    </Label1>
                  </div>
                ))}
              </Fact>
              <Fact label='Processing time'>
                <Label1 className='text-neutral font-semibold'>{service.time}</Label1>
                {timeNote && <Body2 className='text-neutral-700'>{timeNote}</Body2>}
              </Fact>
            </dl>
            <Button asChild size='l' className='w-full'>
              <a href={service.applyHref} aria-label={`Apply now for ${service.name}`}>
                Apply now
              </a>
            </Button>
          </Card>
          <div className='bg-neutral-0 mobile:p-4 flex min-w-0 flex-col gap-8 rounded-md border border-neutral-100 p-6'>
            <nav aria-label='On this page' className='border-b border-neutral-100 pb-4'>
              <ul className='m-0 flex list-none flex-wrap gap-x-6 gap-y-1 p-0'>
                {SECTIONS.map(({ id, label }) => (
                  <li key={id}>
                    <Link href={`#${id}`} size='s' className='mobile:py-3'>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <DetailSection id='overview' title='About this service'>
              <Body1 className='text-neutral-700'>{about}</Body1>
            </DetailSection>
            <DetailSection id='eligibility' title='Eligibility'>
              <ul className='m-0 flex list-disc flex-col gap-2 pl-5 text-neutral-700'>
                {eligibility.map(item => (
                  <li key={item}>
                    <Body1>{item}</Body1>
                  </li>
                ))}
              </ul>
            </DetailSection>
            <DetailSection id='documents' title='Required documents'>
              <ul className='m-0 flex list-disc flex-col gap-3 pl-5 text-neutral-700'>
                {documents.map(({ name, note }) => (
                  <li key={name}>
                    <Body1 className='text-neutral'>{name}</Body1>
                    {note && <Body2>{note}</Body2>}
                  </li>
                ))}
              </ul>
            </DetailSection>
            <DetailSection id='process' title='Process'>
              <ol className='m-0 flex list-none flex-col gap-5 p-0'>
                {steps.map(({ title, description }, index) => (
                  <li key={title} className='flex items-start gap-3'>
                    <div
                      aria-hidden
                      className='bg-primary text-primary-foreground flex size-7 shrink-0 items-center justify-center rounded-full'
                    >
                      <Label1>{index + 1}</Label1>
                    </div>
                    <div className='flex min-w-0 flex-col gap-1 pt-0.5'>
                      <Body1 className='text-neutral font-medium'>{title}</Body1>
                      {description && <Body2 className='text-neutral-700'>{description}</Body2>}
                    </div>
                  </li>
                ))}
              </ol>
            </DetailSection>
          </div>
        </div>
        {related && related.length > 0 && (
          <ServiceCardSection title='Related services' services={related} />
        )}
      </div>
    </PortalShell>
  );
}

export type {
  IServiceCategoryPageProps,
  IServiceDetailPageProps,
  IServiceDiscoveryHomeProps,
  IServiceDocument,
  IServiceFee,
  IServiceStep,
};
export { ServiceCategoryPage, ServiceDetailPage, ServiceDiscoveryHome };
