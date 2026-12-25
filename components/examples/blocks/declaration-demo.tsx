'use client';

import { DECLARATION } from '@/components/blocks/declaration/data';
import { Declaration } from '@/components/blocks/declaration/declaration';
import { Body2 } from '@/components/ui/typography';

export { default as DeclarationDefault } from '@/components/blocks/declaration/page';

export function DeclarationColumn() {
  return (
    <Declaration
      {...DECLARATION}
      layout='column'
      aside={
        <Body2 className='text-lg leading-7 text-inherit'>
          Check your answers before you sign. You cannot change them after you submit.
        </Body2>
      }
    />
  );
}

export function DeclarationFull() {
  return <Declaration {...DECLARATION} layout='full' />;
}

export function DeclarationAfterScroll() {
  return <Declaration {...DECLARATION} initialStep='agree' />;
}
