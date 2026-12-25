'use client';

import { PortalHeader } from '@/components/blocks/portal-shell/portal-header';

import type { ILanguagePageProps } from '@/components/blocks/language-switcher/types';

/** Portal header whose language menu follows the page. */
function LanguageHeader({
  header,
  languages,
  value,
  onValueChange,
}: Pick<ILanguagePageProps, 'header' | 'languages' | 'value' | 'onValueChange'>) {
  return (
    <PortalHeader
      {...header}
      languages={languages}
      language={value}
      onLanguageChange={onValueChange}
    />
  );
}

export { LanguageHeader };
