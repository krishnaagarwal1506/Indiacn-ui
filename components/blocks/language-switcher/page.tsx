'use client';

import { useState } from 'react';

import { LANGUAGES, ASIDE } from '@/components/blocks/language-switcher/data';
import { LanguageSelectorPage } from '@/components/blocks/language-switcher/language-selector-page';

/** Choose the language of the portal. Replace the sample data and handlers with your own. */
export default function Page() {
  const [language, setLanguage] = useState('en');
  return (
    <LanguageSelectorPage
      layout='card'
      aside={ASIDE}
      languages={LANGUAGES}
      value={language}
      onValueChange={setLanguage}
    />
  );
}
