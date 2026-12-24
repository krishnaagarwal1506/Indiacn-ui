'use client';

import { useState } from 'react';

import {
  LanguageFormPage,
  LanguageSelectorPage,
  LanguageUnavailablePage,
  type ILanguage,
} from '@/components/blocks/language-switcher';
import { SectionTitle } from '@/components/blocks/portal-shell';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Body1 } from '@/components/ui/typography';

import type { TFlowLayout } from '@/components/blocks/portal-shell';

const LANGUAGES: ILanguage[] = [
  { code: 'en', label: 'English', name: 'English' },
  { code: 'hi', label: 'हिन्दी', name: 'Hindi' },
  { code: 'bn', label: 'বাংলা', name: 'Bengali' },
  { code: 'mr', label: 'मराठी', name: 'Marathi' },
  { code: 'gu', label: 'ગુજરાતી', name: 'Gujarati' },
  { code: 'ta', label: 'தமிழ்', name: 'Tamil' },
  { code: 'te', label: 'తెలుగు', name: 'Telugu' },
  { code: 'kn', label: 'ಕನ್ನಡ', name: 'Kannada' },
  { code: 'ml', label: 'മലയാളം', name: 'Malayalam' },
  { code: 'pa', label: 'ਪੰਜਾਬੀ', name: 'Punjabi' },
  { code: 'or', label: 'ଓଡ଼ିଆ', name: 'Odia' },
  { code: 'as', label: 'অসমীয়া', name: 'Assamese' },
];

const FORM_TEXT: Record<string, { title: string; name: string; parent: string; income: string }> = {
  en: {
    title: 'Apply for Income Certificate',
    name: 'Applicant name',
    parent: "Father's / husband's name",
    income: 'Annual family income (₹)',
  },
  hi: {
    title: 'आय प्रमाण पत्र के लिए आवेदन',
    name: 'आवेदक का नाम',
    parent: 'पिता / पति का नाम',
    income: 'परिवार की वार्षिक आय (₹)',
  },
  ta: {
    title: 'வருமானச் சான்றிதழுக்கு விண்ணப்பிக்கவும்',
    name: 'விண்ணப்பதாரர் பெயர்',
    parent: 'தந்தை / கணவர் பெயர்',
    income: 'குடும்ப ஆண்டு வருமானம் (₹)',
  },
  te: {
    title: 'ఆదాయ ధృవీకరణ పత్రం కోసం దరఖాస్తు',
    name: 'దరఖాస్తుదారు పేరు',
    parent: 'తండ్రి / భర్త పేరు',
    income: 'కుటుంబ వార్షిక ఆదాయం (₹)',
  },
  mr: {
    title: 'उत्पन्नाच्या दाखल्यासाठी अर्ज',
    name: 'अर्जदाराचे नाव',
    parent: 'वडिलांचे / पतीचे नाव',
    income: 'कुटुंबाचे वार्षिक उत्पन्न (₹)',
  },
  bn: {
    title: 'আয়ের শংসাপত্রের জন্য আবেদন',
    name: 'আবেদনকারীর নাম',
    parent: 'পিতা / স্বামীর নাম',
    income: 'পরিবারের বার্ষিক আয় (₹)',
  },
  gu: {
    title: 'આવકના પ્રમાણપત્ર માટે અરજી',
    name: 'અરજદારનું નામ',
    parent: 'પિતા / પતિનું નામ',
    income: 'કુટુંબની વાર્ષિક આવક (₹)',
  },
  kn: {
    title: 'ಆದಾಯ ಪ್ರಮಾಣಪತ್ರಕ್ಕೆ ಅರ್ಜಿ',
    name: 'ಅರ್ಜಿದಾರರ ಹೆಸರು',
    parent: 'ತಂದೆ / ಗಂಡನ ಹೆಸರು',
    income: 'ಕುಟುಂಬದ ವಾರ್ಷಿಕ ಆದಾಯ (₹)',
  },
};

/** Languages the form is translated into, in the order of `FORM_TEXT`. */
const FORM_LANGUAGES = Object.keys(FORM_TEXT).flatMap(code =>
  LANGUAGES.filter(language => language.code === code),
);

const AVAILABLE = [
  { code: 'en', href: '#english' },
  { code: 'hi', href: '#hindi' },
];

const ASIDE = (
  <div className='flex max-w-md flex-col gap-3'>
    <SectionTitle className='text-primary-foreground'>One portal, many languages</SectionTitle>
    <Body1>Read about services and apply for them in the language you know best.</Body1>
  </div>
);

/** The selector page in one of the flow layouts. */
function SelectorScreen({ layout }: { layout: TFlowLayout }) {
  const [language, setLanguage] = useState('en');
  return (
    <LanguageSelectorPage
      layout={layout}
      aside={ASIDE}
      languages={LANGUAGES}
      value={language}
      onValueChange={setLanguage}
    />
  );
}

export function LanguageSwitcherSelector() {
  return <SelectorScreen layout='card' />;
}

export function LanguageSwitcherSelectorColumn() {
  return <SelectorScreen layout='column' />;
}

export function LanguageSwitcherSelectorFull() {
  return <SelectorScreen layout='full' />;
}

export function LanguageSwitcherInline() {
  const [language, setLanguage] = useState('en');
  const text = FORM_TEXT[language];
  return (
    <LanguageFormPage
      languages={FORM_LANGUAGES}
      value={language}
      onValueChange={setLanguage}
      title={text.title}
    >
      <FormField label={text.name} required>
        <Input name='name' autoComplete='name' defaultValue='Ramesh Kumar' />
      </FormField>
      <FormField label={text.parent} required>
        <Input name='parent' />
      </FormField>
      <FormField label={text.income} required>
        <Input name='income' inputMode='numeric' />
      </FormField>
    </LanguageFormPage>
  );
}

export function LanguageSwitcherUnavailable() {
  const [language, setLanguage] = useState('ta');
  const handleLanguage = (code: string) => {
    // A real portal would open the page in this language instead.
    if (!AVAILABLE.some(item => item.code === code)) setLanguage(code);
  };

  return (
    <LanguageUnavailablePage
      languages={LANGUAGES}
      value={language}
      onValueChange={handleLanguage}
      pageName='Income Certificate'
      expected='May 2026'
      available={AVAILABLE}
    />
  );
}
