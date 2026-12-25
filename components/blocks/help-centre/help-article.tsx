'use client';

import { FlowActions, FlowHeader } from '@/components/blocks/portal-shell/flow-shell';
import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Link } from '@/components/ui/link';
import { Body2 } from '@/components/ui/typography';

import type {
  IHelpArticle,
  IHelpCategory,
  IScreenProps,
} from '@/components/blocks/help-centre/types';

interface IHelpArticleScreenProps extends IScreenProps {
  article: IHelpArticle;
  category: IHelpCategory;
  onHelpHome: () => void;
  onContact: () => void;
  homeHref?: string;
}

/** One article, with the others of its category below it. */
function HelpArticleScreen({
  article,
  category,
  onHelpHome,
  onContact,
  homeHref = '/',
  focusOnMount,
}: IHelpArticleScreenProps) {
  const related = category.articles.filter(({ id }) => id !== article.id);

  return (
    <>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href={homeHref}>Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <Link asChild color='neutral' size='s' className='font-normal'>
              <button type='button' onClick={onHelpHome}>
                Help
              </button>
            </Link>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{category.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <FlowHeader focusOnMount={focusOnMount} title={article.title} />
      <div className='flex flex-col gap-3 text-base leading-6 text-neutral-700'>{article.body}</div>
      {related.length > 0 && (
        <section className='flex flex-col gap-3'>
          <SectionTitle>Related questions</SectionTitle>
          <Accordion type='multiple'>
            {related.map(({ id, title, body }) => (
              <AccordionItem key={id} value={id}>
                <AccordionTrigger className='gap-3 text-left'>{title}</AccordionTrigger>
                <AccordionContent className='flex flex-col gap-3 pt-0 text-neutral-700'>
                  {body}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      )}
      <FlowActions className='mobile:flex-col-reverse items-center'>
        <Button onClick={onContact}>Contact support</Button>
        <Body2 className='text-neutral-700'>Still need help?</Body2>
      </FlowActions>
    </>
  );
}

export { HelpArticleScreen };
