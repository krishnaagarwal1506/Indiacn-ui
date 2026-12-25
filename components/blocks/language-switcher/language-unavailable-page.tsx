import { LanguageHeader } from '@/components/blocks/language-switcher/language-header';
import { LanguageName } from '@/components/blocks/language-switcher/language-name';
import { FlowHeader, FlowShell } from '@/components/blocks/portal-shell/flow-shell';
import { Alert, AlertDescription, AlertFooter, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

import type { ILanguagePageProps } from '@/components/blocks/language-switcher/types';

interface ILanguageUnavailablePageProps extends ILanguagePageProps {
  /** Languages this page can be read in, with the address of each. */
  available: { code: string; href: string }[];
  /** Name of the page, such as "Income Certificate". */
  pageName: string;
  /** When the translation is expected, such as "May 2026". */
  expected?: string;
}

/** Notice that a page is not translated yet, with links to the languages it can be read in. */
function LanguageUnavailablePage({
  layout,
  aside,
  footer,
  header,
  available,
  pageName,
  expected,
  ...control
}: ILanguageUnavailablePageProps) {
  const wanted = control.languages.find(({ code }) => code === control.value);
  const name = wanted?.name ?? control.value;
  const links = available.flatMap(({ code, href }) => {
    const language = control.languages.find(item => item.code === code);
    return language ? [{ language, href }] : [];
  });

  return (
    <FlowShell
      layout={layout}
      aside={aside}
      footer={footer}
      header={<LanguageHeader header={header} {...control} />}
    >
      <FlowHeader
        title={`This page is not yet available in ${name}`}
        description={
          expected
            ? `We are translating the ${pageName} pages. The ${name} version is expected in ${expected}.`
            : `We are translating the ${pageName} pages.`
        }
      />
      <Alert status='warning' className='w-full min-w-0 shadow-none'>
        <AlertTitle>Translation in progress</AlertTitle>
        <AlertDescription>
          You can read this page in another language below, or use the translate option of your
          browser.
        </AlertDescription>
        <AlertFooter>
          {links.map(({ language, href }, index) => (
            <Button
              key={language.code}
              asChild
              variant={index === 0 ? 'filled' : 'outline'}
              className='mobile:min-h-11'
            >
              <a href={href} hrefLang={language.code}>
                Read in <LanguageName language={language} />
              </a>
            </Button>
          ))}
        </AlertFooter>
      </Alert>
    </FlowShell>
  );
}

export type { ILanguageUnavailablePageProps };
export { LanguageUnavailablePage };
