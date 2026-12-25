import { PageSection } from '@/components/blocks/portal-shell/page-section';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

import type { ISchemeQuestion } from '@/components/blocks/scheme-website/types';

/** Answers to common questions. */
function SchemeQuestions({ questions }: { questions: ISchemeQuestion[] }) {
  return (
    <PageSection title='Common questions'>
      <Accordion type='multiple' className='w-full'>
        {questions.map(({ question, answer }) => (
          <AccordionItem key={question} value={question}>
            <AccordionTrigger>{question}</AccordionTrigger>
            <AccordionContent>{answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </PageSection>
  );
}

export { SchemeQuestions };
