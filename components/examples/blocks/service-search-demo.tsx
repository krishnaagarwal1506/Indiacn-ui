'use client';

import { Building2, LaptopMinimal, ReceiptText, Sprout, Users, Wallet } from 'lucide-react';

import {
  DETAIL_HREF,
  CATEGORY_HREF,
  HEADER,
  LINKS,
  CATEGORIES,
  POPULAR,
  FEATURED,
  QUIZ,
  SEARCH,
} from '@/components/blocks/service-search/data';
import { ServiceSearchHome } from '@/components/blocks/service-search/service-search-home';
import { ServiceSearchResults } from '@/components/blocks/service-search/service-search-results';
import { type IService } from '@/components/blocks/service-search/types';

export { default as ServiceSearchBrowse } from '@/components/blocks/service-search/page';

const REVENUE = 'Revenue Department';

const WELFARE = 'Social Welfare Department';

const TAX = 'Income Tax Department';

const INCOME_SERVICES: IService[] = [
  {
    ...LINKS,
    id: 'income',
    name: 'Income Certificate',
    department: REVENUE,
    kind: 'Certificates',
    state: 'Maharashtra',
    fee: 0,
    time: '20 mins',
    days: 0,
    icon: <ReceiptText />,
  },
  {
    ...LINKS,
    id: 'itr',
    name: 'Income Tax Return (ITR) Filing',
    department: TAX,
    kind: 'Services',
    fee: 0,
    time: '30 mins',
    days: 0,
    icon: <LaptopMinimal />,
  },
  {
    ...LINKS,
    id: 'lig',
    name: 'Low Income Group (LIG) Certificate',
    department: WELFARE,
    kind: 'Certificates',
    state: 'Maharashtra',
    fee: 0,
    time: '7 days',
    days: 7,
    icon: <Building2 />,
  },
  {
    ...LINKS,
    id: 'asset',
    name: 'Income & Asset Certificate',
    department: REVENUE,
    kind: 'Certificates',
    state: 'Maharashtra',
    fee: 50,
    time: '15 days',
    days: 15,
    icon: <Wallet />,
  },
  {
    ...LINKS,
    id: 'ews',
    name: 'EWS Certificate',
    department: REVENUE,
    kind: 'Certificates',
    state: 'Karnataka',
    fee: 0,
    time: '10 days',
    days: 10,
    icon: <Users />,
  },
  {
    ...LINKS,
    id: 'kisan',
    name: 'Farmer Income Support',
    department: WELFARE,
    kind: 'Schemes',
    fee: 0,
    time: '30 days',
    days: 30,
    icon: <Sprout />,
  },
  {
    ...LINKS,
    id: 'refund',
    name: 'Income Tax Refund Status',
    department: TAX,
    kind: 'Services',
    fee: 0,
    time: 'Instant',
    days: 0,
    icon: <LaptopMinimal />,
  },
];

const DID_YOU_MEAN = [
  { label: 'Income Certificate', href: DETAIL_HREF },
  { label: 'Income & Asset Certificate', href: `${DETAIL_HREF}?service=income-asset` },
];

export function ServiceSearchSuggestions() {
  return (
    <ServiceSearchHome
      header={HEADER}
      description='Search 3,000+ services, schemes and certificates'
      search={{ ...SEARCH, defaultQuery: 'income', defaultOpen: true }}
      categories={CATEGORIES}
      featured={FEATURED}
      popular={POPULAR}
      help={QUIZ}
    />
  );
}

export function ServiceSearchResultsDemo() {
  return (
    <ServiceSearchResults
      header={HEADER}
      query='income'
      search={SEARCH}
      services={INCOME_SERVICES}
      pageSize={5}
      browseHref={CATEGORY_HREF}
    />
  );
}

export function ServiceSearchEmpty() {
  return (
    <ServiceSearchResults
      header={HEADER}
      query='xyz123'
      search={SEARCH}
      services={[]}
      didYouMean={DID_YOU_MEAN}
      popular={POPULAR}
      browseHref={CATEGORY_HREF}
    />
  );
}
