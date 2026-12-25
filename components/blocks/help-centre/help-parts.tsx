'use client';

import { ArrowLeft, ChevronRight } from 'lucide-react';
import { ReactNode, useCallback } from 'react';

import { Button } from '@/components/ui/button';
import { InputMessage } from '@/components/ui/input';
import { Link } from '@/components/ui/link';

import type { IHelpArticle } from '@/components/blocks/help-centre/types';

/** An error that belongs to the whole form. */
function ActionError({ children }: { children?: ReactNode }) {
  return (
    <div role='alert' className='empty:hidden'>
      {children && <InputMessage status='error'>{children}</InputMessage>}
    </div>
  );
}

/** Goes to the screen before. */
function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      variant='text'
      prefixIcon={<ArrowLeft aria-hidden />}
      onClick={onClick}
      className='mobile:min-h-11 -ml-4 self-start'
    >
      Back
    </Button>
  );
}

/** Opens an article. A button, because it changes the screen and not the address. */
function ArticleButton({
  article,
  onOpen,
}: {
  article: IHelpArticle;
  onOpen: (id: string) => void;
}) {
  const handleClick = useCallback(() => onOpen(article.id), [onOpen, article.id]);

  return (
    <Link asChild size='s' className='min-h-11 w-full justify-between gap-3 text-left'>
      <button type='button' onClick={handleClick}>
        {article.title}
        <ChevronRight aria-hidden className='size-4 shrink-0' />
      </button>
    </Link>
  );
}

export { ActionError, ArticleButton, BackButton };
