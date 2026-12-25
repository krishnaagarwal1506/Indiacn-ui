import { ReactNode } from 'react';

import { LanguageHeader } from '@/components/blocks/language-switcher/language-header';
import { LanguageToggle } from '@/components/blocks/language-switcher/language-toggle';
import { FlowHeader, FlowShell } from '@/components/blocks/portal-shell/flow-shell';
import { Body2 } from '@/components/ui/typography';

import type { ILanguagePageProps } from '@/components/blocks/language-switcher/types';

interface ILanguageFormPageProps extends ILanguagePageProps {
  /** Heading in the language in use. */
  title: string;
  /** The form, with its text in the language in use. */
  children: ReactNode;
  /** Line above the toggle, in the language of the page around the form. */
  hint?: string;
  /** Languages shown before "more". */
  visible?: number;
}

/**
 * A form with the language toggle above it. Keep the values of the form in state, or leave its
 * fields mounted, so that a change of language does not lose them.
 */
function LanguageFormPage({
  layout,
  aside,
  footer,
  header,
  title,
  hint = 'Choose the language of this form. What you have typed stays saved.',
  visible,
  children,
  ...control
}: ILanguageFormPageProps) {
  return (
    <FlowShell
      layout={layout}
      aside={aside}
      footer={footer}
      header={<LanguageHeader header={header} {...control} />}
    >
      <div className='flex flex-col gap-3'>
        <Body2 className='text-neutral-700'>{hint}</Body2>
        <LanguageToggle {...control} visible={visible} aria-label='Form language' />
      </div>
      <div lang={control.value} dir='auto' className='flex flex-col gap-6'>
        <FlowHeader title={title} />
        {children}
      </div>
    </FlowShell>
  );
}

export type { ILanguageFormPageProps };
export { LanguageFormPage };
