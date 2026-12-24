import {
  ConsultationBookingConfirmed,
  ConsultationBookingProviders,
  ConsultationBookingReschedule,
  ConsultationBookingSlot,
  ConsultationBookingSummary,
} from '@/components/examples/blocks/consultation-booking-demo';
import {
  LanguageSwitcherInline,
  LanguageSwitcherSelector,
  LanguageSwitcherSelectorColumn,
  LanguageSwitcherSelectorFull,
  LanguageSwitcherUnavailable,
} from '@/components/examples/blocks/language-switcher-demo';
import {
  ServiceDiscoveryCategory,
  ServiceDiscoveryDetail,
  ServiceDiscoveryHomepage,
} from '@/components/examples/blocks/service-discovery-demo';
import {
  ServiceSearchBrowse,
  ServiceSearchEmpty,
  ServiceSearchResultsDemo,
  ServiceSearchSuggestions,
} from '@/components/examples/blocks/service-search-demo';

import type { IBlock } from '@/registry/blocks/types';

export const SEARCH_BLOCKS: IBlock[] = [
  {
    name: 'service-discovery',
    title: 'Service Discovery',
    screens: [
      { id: 'homepage', title: 'Homepage', component: ServiceDiscoveryHomepage, height: 900 },
      { id: 'category', title: 'Category', component: ServiceDiscoveryCategory, height: 900 },
      {
        id: 'service-detail',
        title: 'Service detail',
        component: ServiceDiscoveryDetail,
        height: 900,
      },
    ],
  },
  {
    name: 'service-search',
    title: 'Service Search',
    screens: [
      { id: 'browse', title: 'Browse', component: ServiceSearchBrowse, height: 900 },
      { id: 'suggestions', title: 'Suggestions', component: ServiceSearchSuggestions },
      { id: 'results', title: 'Results', component: ServiceSearchResultsDemo, height: 900 },
      { id: 'empty', title: 'No results', component: ServiceSearchEmpty },
    ],
  },
  {
    name: 'consultation-booking',
    title: 'Consultation Booking',
    screens: [
      { id: 'providers', title: 'Providers', component: ConsultationBookingProviders },
      {
        id: 'pick-slot',
        title: 'Pick date and time',
        component: ConsultationBookingSlot,
        height: 1000,
      },
      { id: 'summary', title: 'Summary', component: ConsultationBookingSummary },
      { id: 'confirmed', title: 'Confirmed', component: ConsultationBookingConfirmed },
      {
        id: 'reschedule',
        title: 'Reschedule',
        component: ConsultationBookingReschedule,
        height: 1000,
      },
    ],
  },
  {
    name: 'language-switcher',
    title: 'Language Switcher',
    screens: [
      { id: 'header-selector', title: 'Header selector', component: LanguageSwitcherSelector },
      {
        id: 'header-selector-column',
        title: 'Header selector, column',
        component: LanguageSwitcherSelectorColumn,
      },
      {
        id: 'header-selector-full',
        title: 'Header selector, full',
        component: LanguageSwitcherSelectorFull,
      },
      { id: 'inline-toggle', title: 'Inline toggle', component: LanguageSwitcherInline },
      {
        id: 'not-available',
        title: 'Content not available',
        component: LanguageSwitcherUnavailable,
      },
    ],
  },
];
