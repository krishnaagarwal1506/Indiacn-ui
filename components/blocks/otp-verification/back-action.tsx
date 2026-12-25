'use client';

import { ArrowLeft } from 'lucide-react';
import { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { Link } from '@/components/ui/link';

interface IBackActionProps {
  children?: ReactNode;
  onClick?: () => void;
  /** Goes to another page instead. */
  href?: string;
}

/** Back button (or link, with `href`) above the heading of a step. */
function BackAction({ children = 'Back', onClick, href }: IBackActionProps) {
  if (href !== undefined) {
    return (
      <Link
        href={href}
        size='s'
        prefixIcon={<ArrowLeft aria-hidden />}
        className='mobile:min-h-11 -mb-2'
      >
        {children}
      </Link>
    );
  }
  return (
    <Button
      type='button'
      variant='text'
      size='s'
      onClick={onClick}
      prefixIcon={<ArrowLeft aria-hidden className='size-4' />}
      className='mobile:min-h-11 -mb-2 -ml-3 self-start'
    >
      {children}
    </Button>
  );
}

export { BackAction };
