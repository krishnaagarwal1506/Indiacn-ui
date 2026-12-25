import type { ILanguage } from '@/components/blocks/language-switcher/types';

/** A language in its own script, marked up so that it is read with the right voice. */
function LanguageName({ language: { code, label } }: { language: ILanguage }) {
  return (
    <div lang={code} dir='auto' className='inline'>
      {label}
    </div>
  );
}

export { LanguageName };
