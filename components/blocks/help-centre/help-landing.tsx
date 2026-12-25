'use client';

import { ChangeEvent, useCallback, useState } from 'react';

import { ArticleButton } from '@/components/blocks/help-centre/help-parts';
import { FlowActions, FlowHeader } from '@/components/blocks/portal-shell/flow-shell';
import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { matchesSearch, Search } from '@/components/ui/search';
import { Body2, Label2 } from '@/components/ui/typography';

import type { IHelpCategory, IScreenProps } from '@/components/blocks/help-centre/types';

interface IHelpLandingProps extends IScreenProps {
  categories: IHelpCategory[];
  onOpenArticle: (id: string) => void;
  onContact: () => void;
}

/** Search and categories of help articles. */
function HelpLanding({ categories, onOpenArticle, onContact, focusOnMount }: IHelpLandingProps) {
  const [query, setQuery] = useState('');
  const handleQuery = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value),
    [],
  );
  const handleClear = useCallback(() => setQuery(''), []);

  const searching = query.trim() !== '';
  const results = searching
    ? categories.flatMap(category =>
        category.articles.filter(article =>
          matchesSearch(`${article.title} ${category.title}`, query, 'contains'),
        ),
      )
    : [];
  const count = `${results.length} ${results.length === 1 ? 'article' : 'articles'} found`;

  return (
    <>
      <FlowHeader
        focusOnMount={focusOnMount}
        title='Help centre'
        description='Find answers to common questions or contact our support team.'
      />
      <Search
        size='l'
        label='Search help articles'
        placeholder='For example, track my application'
        value={query}
        onChange={handleQuery}
        onClear={handleClear}
      />
      <Label2 role='status' className='sr-only'>
        {searching ? count : ''}
      </Label2>
      {searching ? (
        <section className='flex flex-col gap-3'>
          <SectionTitle>{results.length > 0 ? count : 'No articles found'}</SectionTitle>
          {results.length > 0 ? (
            <ul role='list' className='flex flex-col divide-y divide-neutral-200'>
              {results.map(article => (
                <li key={article.id}>
                  <ArticleButton article={article} onOpen={onOpenArticle} />
                </li>
              ))}
            </ul>
          ) : (
            <Body2 className='text-neutral-700'>
              Try other words, or contact our support team below.
            </Body2>
          )}
        </section>
      ) : (
        <section className='flex flex-col gap-3'>
          <SectionTitle>Browse by category</SectionTitle>
          <Accordion type='single' collapsible>
            {categories.map(category => (
              <AccordionItem key={category.id} value={category.id}>
                <AccordionTrigger className='gap-3 text-left'>{category.title}</AccordionTrigger>
                <AccordionContent className='pt-0'>
                  <ul role='list' className='flex flex-col'>
                    {category.articles.map(article => (
                      <li key={article.id}>
                        <ArticleButton article={article} onOpen={onOpenArticle} />
                      </li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      )}
      <FlowActions className='mobile:flex-col-reverse items-center'>
        <Button onClick={onContact}>Contact support</Button>
        <Body2 className='text-neutral-700'>Did not find an answer?</Body2>
      </FlowActions>
    </>
  );
}

export { HelpLanding };
