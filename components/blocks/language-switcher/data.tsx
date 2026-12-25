import { type ILanguage } from '@/components/blocks/language-switcher/types';
import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { Body1 } from '@/components/ui/typography';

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

const ASIDE = (
  <div className='flex max-w-md flex-col gap-3'>
    <SectionTitle className='text-primary-foreground'>One portal, many languages</SectionTitle>
    <Body1>Read about services and apply for them in the language you know best.</Body1>
  </div>
);

export { LANGUAGES, ASIDE };
