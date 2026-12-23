import { ArrowRight, Github } from 'lucide-react';
import Link from 'next/link';

import { ChakraBgDark } from '@/components/home/chakra-bg';
import { Button } from '@/components/ui/button';
import { Body1, Body2, Headline2, Label1, Label2, Label3 } from '@/components/ui/typography';
import { COMPONENT_COUNT, DOC_PAGE_COUNT, GITHUB_URL } from '@/constants';

/* Size and leading always travel together. Overriding only fontSize leaves
 * Headline2's own 40px line-height behind, and at 48px the lines collide. */
const HEADING_STYLE = {
  fontSize: 'clamp(32px, 4vw, 48px)',
  lineHeight: 1.1,
  letterSpacing: '-0.02em',
} as const;

export const CommunityCtaSection = () => (
  <div className='dark'>
    <section className='bg-neutral-0 relative overflow-hidden py-28'>
      <ChakraBgDark />
      <div className='relative mx-auto max-w-6xl px-6'>
        <div className='grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16'>
          <div>
            <Label2 className='text-primary mb-4 block font-semibold tracking-widest uppercase'>
              Community
            </Label2>
            <Headline2
              className='text-neutral mb-5 font-semibold tracking-tight'
              style={HEADING_STYLE}
            >
              A movement, not a library.
            </Headline2>
            <Body1 className='mb-8 max-w-[540px] text-neutral-600'>
              IndiaCN is built in the open, by Indian developers, designers, and accessibility
              advocates. Star the repo, file an issue, ship a component — every contribution shapes
              the standard.
            </Body1>
            <div className='flex flex-wrap gap-3'>
              <Button asChild prefixIcon={<Github className='size-4' />}>
                <a href={GITHUB_URL} target='_blank' rel='noopener noreferrer'>
                  Contribute on GitHub
                </a>
              </Button>
              <Button asChild variant='outline' suffixIcon={<ArrowRight className='size-4' />}>
                <Link href='/docs'>Browse docs</Link>
              </Button>
            </div>
          </div>

          <div className='rounded-2xl border border-neutral-200 bg-neutral-50 p-7'>
            <div className='grid grid-cols-2 gap-6'>
              {[
                { v: String(COMPONENT_COUNT), l: 'Components' },
                { v: String(DOC_PAGE_COUNT), l: 'Documented pages' },
                { v: 'WCAG', l: '2.1 AA compliant' },
                { v: 'MIT', l: 'License — forever free' },
              ].map(s => (
                <div key={s.l}>
                  <Label1 className='text-neutral text-3xl font-semibold tracking-tight'>
                    {s.v}
                  </Label1>
                  <Label3 className='mt-1.5 block tracking-widest text-neutral-500 uppercase'>
                    {s.l}
                  </Label3>
                </div>
              ))}
            </div>
            <div className='my-6 h-px bg-neutral-200' />
            <Body2 className='text-neutral leading-relaxed font-semibold'>
              &ldquo;Suggest a component, file an issue, or open a PR — every contribution shapes
              the standard.&rdquo;
            </Body2>
            <Body2 className='mt-1.5 text-neutral-500'>— From the project README</Body2>
          </div>
        </div>
      </div>
    </section>
  </div>
);
