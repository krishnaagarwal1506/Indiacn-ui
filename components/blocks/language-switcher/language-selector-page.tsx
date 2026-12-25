'use client';

import { useState } from 'react';

import { LanguageHeader } from '@/components/blocks/language-switcher/language-header';
import { LanguageName } from '@/components/blocks/language-switcher/language-name';
import { LanguageSelect } from '@/components/blocks/language-switcher/language-select';
import { FlowHeader, FlowShell } from '@/components/blocks/portal-shell/flow-shell';
import { Body2 } from '@/components/ui/typography';

import type { ILanguagePageProps } from '@/components/blocks/language-switcher/types';

interface ILanguageSelectorPageProps extends ILanguagePageProps {
  title?: string;
  description?: string;
  helpText?: string;
}

/** Page to choose the language of the portal. The header menu and the page stay in step. */
function LanguageSelectorPage({
  layout,
  aside,
  footer,
  header,
  title = 'Choose your interface language',
  description = 'Switch the portal to the language you read most comfortably. You can change this at any time from the header.',
  helpText = 'The portal changes as soon as you choose. The page does not reload.',
  ...control
}: ILanguageSelectorPageProps) {
  const [initial] = useState(control.value);
  const [hasChanged, setHasChanged] = useState(false);
  const current = control.languages.find(({ code }) => code === control.value);
  // Say the language only after a change, not when the page loads.
  if (!hasChanged && control.value !== initial) setHasChanged(true);

  return (
    <FlowShell
      layout={layout}
      aside={aside}
      footer={footer}
      header={<LanguageHeader header={header} {...control} />}
    >
      <FlowHeader title={title} description={description} />
      <div className='flex flex-col gap-2'>
        <LanguageSelect {...control} />
        <Body2 className='text-neutral-700'>{helpText}</Body2>
      </div>
      <div role='status' className='sr-only'>
        {hasChanged && current && (
          <>
            Language: <LanguageName language={current} />
          </>
        )}
      </div>
    </FlowShell>
  );
}

export type { ILanguageSelectorPageProps };
export { LanguageSelectorPage };
