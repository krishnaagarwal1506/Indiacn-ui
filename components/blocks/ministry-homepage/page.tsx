import { MinistryAbout } from '@/components/blocks/ministry-about/ministry-about';
import { MinistryHero } from '@/components/blocks/ministry-hero/ministry-hero';
import {
  ABOUT,
  FOOTER,
  HEADER,
  HERO,
  MEDIA,
  QUICK_LINKS,
  SERVICES,
} from '@/components/blocks/ministry-homepage/data';
import { MinistryFooter } from '@/components/blocks/ministry-homepage/ministry-footer';
import { MinistryQuickLinks } from '@/components/blocks/ministry-homepage/ministry-quick-links';
import { MinistryMedia } from '@/components/blocks/ministry-media/ministry-media';
import { MinistryServices } from '@/components/blocks/ministry-services/ministry-services';
import { PortalHeader } from '@/components/blocks/portal-shell/portal-header';
import { PortalShell } from '@/components/blocks/portal-shell/portal-shell';

/** Home page of a ministry. Reorder or remove sections, and replace the sample content. */
export default function Page() {
  return (
    <PortalShell
      header={<PortalHeader {...HEADER} />}
      footer={<MinistryFooter {...FOOTER} />}
      mainClassName='mobile:p-0 max-w-none p-0'
    >
      <MinistryHero {...HERO} />
      <MinistryAbout {...ABOUT} />
      <MinistryServices {...SERVICES} />
      <MinistryMedia {...MEDIA} />
      <MinistryQuickLinks links={QUICK_LINKS} title='Work with us' />
    </PortalShell>
  );
}
