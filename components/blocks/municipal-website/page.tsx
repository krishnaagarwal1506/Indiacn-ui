import { MinistryHero } from '@/components/blocks/ministry-hero/ministry-hero';
import { MinistryFooter } from '@/components/blocks/ministry-homepage/ministry-footer';
import { MinistryQuickLinks } from '@/components/blocks/ministry-homepage/ministry-quick-links';
import { MinistryServices } from '@/components/blocks/ministry-services/ministry-services';
import {
  FOOTER,
  HEADER,
  HELPLINES,
  HERO,
  QUICK_LINKS,
  SERVICES,
  WARDS,
} from '@/components/blocks/municipal-website/data';
import { Helplines } from '@/components/blocks/municipal-website/helplines';
import { WardFinder } from '@/components/blocks/municipal-website/ward-finder';
import { PortalHeader } from '@/components/blocks/portal-shell/portal-header';
import { PortalShell } from '@/components/blocks/portal-shell/portal-shell';

/** Home page of a city corporation. Reorder or remove sections, and replace the sample content. */
export default function Page() {
  return (
    <PortalShell
      header={<PortalHeader {...HEADER} />}
      footer={<MinistryFooter {...FOOTER} />}
      mainClassName='mobile:p-0 max-w-none p-0'
    >
      <MinistryHero {...HERO} />
      <MinistryServices {...SERVICES} />
      <WardFinder wards={WARDS} />
      <Helplines helplines={HELPLINES} />
      <MinistryQuickLinks links={QUICK_LINKS} title='Open government' />
    </PortalShell>
  );
}
