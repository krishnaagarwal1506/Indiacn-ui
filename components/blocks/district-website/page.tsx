import {
  FACTS,
  FOOTER,
  HEADER,
  HERO,
  LOGO,
  OFFICES,
  PLACES,
  SERVICES,
} from '@/components/blocks/district-website/data';
import { DistrictProfile } from '@/components/blocks/district-website/district-profile';
import { OfficeDirectory } from '@/components/blocks/district-website/office-directory';
import { Places } from '@/components/blocks/district-website/places';
import { MinistryHero } from '@/components/blocks/ministry-hero/ministry-hero';
import { MinistryFooter } from '@/components/blocks/ministry-homepage/ministry-footer';
import { MinistryServices } from '@/components/blocks/ministry-services/ministry-services';
import { PortalHeader } from '@/components/blocks/portal-shell/portal-header';
import { PortalShell } from '@/components/blocks/portal-shell/portal-shell';

/** Home page of a district. Reorder or remove sections, and replace the sample content. */
export default function Page() {
  return (
    <PortalShell
      header={<PortalHeader {...HEADER} logo={LOGO} />}
      footer={<MinistryFooter {...FOOTER} />}
      mainClassName='mobile:p-0 max-w-none p-0'
    >
      <MinistryHero {...HERO} />
      <DistrictProfile
        title='About the district'
        facts={FACTS}
        note='Sample facts. Show the source and the date of your own.'
      >
        Suryapura is a farming district between the hills and the river. Cotton and oranges are its
        main crops, and most of its small factories are around the district town.
      </DistrictProfile>
      <MinistryServices {...SERVICES} className='bg-transparent' />
      <Places places={PLACES} />
      <OfficeDirectory offices={OFFICES} />
    </PortalShell>
  );
}
