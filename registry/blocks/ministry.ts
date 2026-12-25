import { DistrictWebsiteDefault } from '@/components/examples/blocks/district-website-demo';
import { MinistryAboutDefault } from '@/components/examples/blocks/ministry-about-demo';
import {
  MinistryHeroBannerOnly,
  MinistryHeroDefault,
} from '@/components/examples/blocks/ministry-hero-demo';
import { MinistryHomepageDefault } from '@/components/examples/blocks/ministry-homepage-demo';
import { MinistryMediaDefault } from '@/components/examples/blocks/ministry-media-demo';
import {
  MinistryServicesDefault,
  MinistryServicesSingle,
} from '@/components/examples/blocks/ministry-services-demo';
import { MunicipalWebsiteDefault } from '@/components/examples/blocks/municipal-website-demo';
import { NoticeBoardDefault } from '@/components/examples/blocks/notice-board-demo';
import { SchemeWebsiteDefault } from '@/components/examples/blocks/scheme-website-demo';

import type { IBlock } from '@/registry/blocks/types';

export const MINISTRY_BLOCKS: IBlock[] = [
  {
    name: 'ministry-hero',
    title: 'Ministry Hero',
    screens: [
      { id: 'default', title: 'With notices, updates and figures', component: MinistryHeroDefault },
      { id: 'banner', title: 'Banner only', component: MinistryHeroBannerOnly },
    ],
  },
  {
    name: 'ministry-about',
    title: 'Ministry About',
    screens: [{ id: 'default', title: 'About and ministers', component: MinistryAboutDefault }],
  },
  {
    name: 'ministry-services',
    title: 'Ministry Services',
    screens: [
      { id: 'default', title: 'With categories', component: MinistryServicesDefault },
      { id: 'single', title: 'One category', component: MinistryServicesSingle },
    ],
  },
  {
    name: 'ministry-media',
    title: 'Ministry Media',
    screens: [{ id: 'default', title: 'Media and gallery', component: MinistryMediaDefault }],
  },
  {
    name: 'ministry-homepage',
    title: 'Ministry Homepage',
    screens: [
      { id: 'default', title: 'Home page', component: MinistryHomepageDefault, height: 900 },
    ],
  },
  {
    name: 'municipal-website',
    title: 'Municipal Website',
    screens: [
      { id: 'default', title: 'Default', component: MunicipalWebsiteDefault, height: 1800 },
    ],
  },
  {
    name: 'district-website',
    title: 'District Website',
    screens: [{ id: 'default', title: 'Default', component: DistrictWebsiteDefault, height: 2200 }],
  },
  {
    name: 'scheme-website',
    title: 'Scheme Website',
    screens: [{ id: 'default', title: 'Default', component: SchemeWebsiteDefault, height: 2000 }],
  },
  {
    name: 'notice-board',
    title: 'Notice Board',
    screens: [{ id: 'default', title: 'Default', component: NoticeBoardDefault, height: 1200 }],
  },
];
