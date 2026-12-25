'use client';

import {
  type IPressRelease,
  MinistryMedia,
} from '@/components/blocks/ministry-media/ministry-media';
import { PortalShell } from '@/components/blocks/portal-shell/portal-shell';
import { PageTitle } from '@/components/blocks/portal-shell/titles';

import type { IMinistryPhoto, IMinistryVideo } from '@/components/blocks/ministry-media/types';

const RELEASES: IPressRelease[] = [
  {
    id: 'r1',
    title: 'Ministry opens applications for the national scholarship scheme',
    href: '#release-1',
    date: '10 June 2026',
    note: 'PDF, 240 KB',
  },
  {
    id: 'r2',
    title: 'Review meeting held with state governments on digital services',
    href: '#release-2',
    date: '4 June 2026',
    note: 'PDF, 180 KB',
  },
  {
    id: 'r3',
    title: 'Draft rules published for public comments',
    href: '#release-3',
    date: '28 May 2026',
    note: 'PDF, 1.1 MB',
  },
];

// Add `src` and `thumbnail` with your own pictures. Without them a placeholder is shown.
const PHOTOS: IMinistryPhoto[] = [
  {
    id: 'p1',
    title: 'National workshop on digital services',
    alt: 'Placeholder for a photo of people seated in a conference hall',
    date: '9 June 2026',
  },
  {
    id: 'p2',
    title: 'New service centre opens',
    alt: 'Placeholder for a photo of the entrance of a service centre',
    date: '2 June 2026',
  },
  {
    id: 'p3',
    title: 'Scholarship award ceremony',
    alt: 'Placeholder for a photo of students on a stage',
    date: '25 May 2026',
  },
  {
    id: 'p4',
    title: 'Tree planting drive',
    alt: 'Placeholder for a photo of staff planting trees',
    date: '18 May 2026',
  },
];

const VIDEOS: IMinistryVideo[] = [
  {
    id: 'v1',
    title: 'How to apply for a scholarship',
    href: '#video-1',
    date: '1 June 2026',
    duration: '4 min 12 sec',
  },
  {
    id: 'v2',
    title: 'How to track your application',
    href: '#video-2',
    date: '20 May 2026',
    duration: '2 min 40 sec',
  },
];

export function MinistryMediaDefault() {
  return (
    <PortalShell mainClassName='mobile:p-0 max-w-none p-0'>
      <PageTitle className='sr-only'>Media centre</PageTitle>
      <MinistryMedia
        releases={RELEASES}
        photos={PHOTOS}
        videos={VIDEOS}
        allReleasesHref='#releases'
        galleryHref='#gallery'
      />
    </PortalShell>
  );
}
