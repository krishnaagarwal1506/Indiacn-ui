import { CommunityCtaSection } from '@/components/home/community-cta-section';
import { ComponentsSection, ComponentTicker } from '@/components/home/components-section';
import { FooterSection } from '@/components/home/footer-section';
import { HeroSection } from '@/components/home/hero-section';
import { InstallSection } from '@/components/home/install-section';
import { PillarsSection } from '@/components/home/pillars-section';
import { SiteHeader } from '@/components/home/site-header';
import { ThemeBand } from '@/components/home/theme-band';
import { UseCasesSection } from '@/components/home/use-cases-section';
import { getDocEntries } from '@/utils/seo/docs';
import { homeGraph, jsonLd } from '@/utils/seo/schema';

export default function Home() {
  return (
    <>
      {/* Names the page and enumerates the components it advertises, so the
          library's contents are stated rather than inferred from prose. */}
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: jsonLd(homeGraph(getDocEntries())) }}
      />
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
