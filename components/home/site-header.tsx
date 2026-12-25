'use client';

import { ArrowRight, Github } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { BrandName } from '@/components/home/brand-name';
import { ChakraMark } from '@/components/home/chakra-mark';
import { Button } from '@/components/ui/button';
import { GITHUB_URL } from '@/constants';
import { cn } from '@/lib/utils';

export const SiteHeader = () => {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <header
      className={cn(
        'sticky top-0 z-50 transition-all duration-200',
        scrolled
          ? 'bg-neutral-0/90 border-b border-neutral-200 backdrop-blur-md'
          : 'bg-neutral-0 border-b border-transparent',
      )}
    >
      <div className='mx-auto flex h-16 max-w-6xl items-center justify-between px-6'>
        <div className='flex items-center gap-8'>
          <Link href='/' className='text-neutral flex items-center gap-2.5 no-underline'>
            <ChakraMark size={24} />
            <BrandName />
          </Link>
          <nav aria-label='Primary navigation' className='hidden items-center gap-6 md:flex'>
            {[
              { label: 'Components', href: '/#components' },
              { label: 'Docs', href: '/docs' },
              { label: 'Blocks', href: '/blocks' },
            ].map(({ label, href }) => (
              <Link
                key={label}
                href={href}
                className='hover:text-neutral text-sm font-medium text-neutral-600 no-underline transition-colors'
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
        <div className='flex items-center gap-2 sm:gap-3'>
          <Button
            asChild
            variant='outline'
            size='s'
            prefixIcon={<Github className='size-3.5' />}
            className='hidden sm:inline-flex'
          >
            <a href={GITHUB_URL} target='_blank' rel='noopener noreferrer'>
              Star on GitHub
            </a>
          </Button>
          <Button asChild size='s' suffixIcon={<ArrowRight className='size-3.5' />}>
            <Link href='/docs'>Get started</Link>
          </Button>
        </div>
      </div>
    </header>
  );
};
