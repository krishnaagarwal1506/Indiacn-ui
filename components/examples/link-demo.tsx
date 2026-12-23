import { ArrowRight, Download } from 'lucide-react';
import NextLink from 'next/link';

import { Link } from '@/components/ui/link';
import { Body1 } from '@/components/ui/typography';

export function LinkDefault() {
  return <Link href='#services'>View all services</Link>;
}

export function LinkColors() {
  return (
    <div className='flex flex-wrap gap-6'>
      <Link href='#primary'>Primary link</Link>
      <Link href='#neutral' color='neutral'>
        Neutral link
      </Link>
    </div>
  );
}

export function LinkSizes() {
  return (
    <div className='flex flex-wrap items-center gap-6'>
      <Link href='#small' size='s'>
        Small link
      </Link>
      <Link href='#medium' size='m'>
        Medium link
      </Link>
    </div>
  );
}

export function LinkWithIcons() {
  return (
    <div className='flex flex-wrap gap-6'>
      <Link href='#download' prefixIcon={<Download aria-hidden />}>
        Download form
      </Link>
      <Link href='#continue' suffixIcon={<ArrowRight aria-hidden />}>
        Continue
      </Link>
    </div>
  );
}

export function LinkExternal() {
  return (
    <Link external href='https://www.india.gov.in'>
      National Portal of India
    </Link>
  );
}

export function LinkInText() {
  return (
    <Body1 className='text-neutral'>
      Read the{' '}
      <Link href='#eligibility' underline='always' className='inline'>
        eligibility rules
      </Link>{' '}
      before you apply.
    </Body1>
  );
}

export function LinkDisabled() {
  return (
    <Link disabled href='#results'>
      Results (available from 1 March)
    </Link>
  );
}

export function LinkAsChild() {
  return (
    <Link asChild>
      <NextLink href='/docs'>Documentation</NextLink>
    </Link>
  );
}
