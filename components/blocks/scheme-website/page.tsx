import { MinistryHero } from '@/components/blocks/ministry-hero/ministry-hero';
import { MinistryFooter } from '@/components/blocks/ministry-homepage/ministry-footer';
import { PortalHeader } from '@/components/blocks/portal-shell/portal-header';
import { PortalShell } from '@/components/blocks/portal-shell/portal-shell';
import {
  BENEFITS,
  DATES,
  DOCUMENTS,
  DOWNLOADS,
  ELIGIBILITY,
  FOOTER,
  HEADER,
  HERO,
  QUESTIONS,
  STEPS,
} from '@/components/blocks/scheme-website/data';
import { DatesAndDownloads } from '@/components/blocks/scheme-website/dates-and-downloads';
import { HowToApply } from '@/components/blocks/scheme-website/how-to-apply';
import { SchemeOverview } from '@/components/blocks/scheme-website/scheme-overview';
import { SchemeQuestions } from '@/components/blocks/scheme-website/scheme-questions';
import { Button } from '@/components/ui/button';

/** Website of one scheme. Reorder or remove sections, and replace the sample content. */
export default function Page() {
  return (
    <PortalShell
      header={<PortalHeader {...HEADER} />}
      footer={<MinistryFooter {...FOOTER} />}
      mainClassName='mobile:p-0 max-w-none p-0'
    >
      <MinistryHero {...HERO} />
      <SchemeOverview benefits={BENEFITS} eligibility={ELIGIBILITY} documents={DOCUMENTS} />
      <HowToApply
        steps={STEPS}
        action={
          <Button asChild size='l' className='self-start'>
            <a href='#apply'>Apply now</a>
          </Button>
        }
      />
      <DatesAndDownloads dates={DATES} downloads={DOWNLOADS} />
      <SchemeQuestions questions={QUESTIONS} />
    </PortalShell>
  );
}
