import { JsonLd } from '@/components/docs/json-ld';
import { CommunityCtaSection } from '@/components/home/community-cta-section';
import { ComponentsSection, ComponentTicker } from '@/components/home/components-section';
import { FooterSection } from '@/components/home/footer-section';
import { HeroSection } from '@/components/home/hero-section';
import { InstallSection } from '@/components/home/install-section';
import { PillarsSection } from '@/components/home/pillars-section';
import { SiteHeader } from '@/components/home/site-header';
import { ThemeBand } from '@/components/home/theme-band';
import { UseCasesSection } from '@/components/home/use-cases-section';
import { SITE_URL } from '@/constants';
import { SOURCE_CODE_SCHEMA } from '@/utils/seo';

import type { Metadata } from 'next';

export const metadata: Metadata = {
  alternates: { canonical: SITE_URL },
};

export default function Home() {
  return (
    <>
      <JsonLd data={SOURCE_CODE_SCHEMA} />
      <SiteHeader />

      <main>
        <HeroSection />
        <ComponentTicker />
        <ComponentsSection />
        <InstallSection />
        <PillarsSection />
        <ThemeBand />
        <UseCasesSection />
        <CommunityCtaSection />
      </main>

      <FooterSection />
    </>
  );
}
