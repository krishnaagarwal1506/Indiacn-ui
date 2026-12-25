import type { IFlowShellProps } from '@/components/blocks/portal-shell/flow-shell';
import type { IPortalHeaderProps } from '@/components/blocks/portal-shell/portal-header';

interface ILanguage {
  /** BCP 47 code, such as `hi`. */
  code: string;
  /** Name in the language itself, such as "हिन्दी". */
  label: string;
  /** Name in the language of the page, such as "Hindi". */
  name: string;
}

interface ILanguageControlProps {
  languages: ILanguage[];
  /** Code of the language in use. */
  value: string;
  /** Load the translation, and set `lang` on the `html` element to match. */
  onValueChange: (code: string) => void;
}

interface ILanguagePageProps
  extends Pick<IFlowShellProps, 'layout' | 'aside' | 'footer'>,
    ILanguageControlProps {
  /** Props of the portal header, such as `title` and `links`. */
  header?: Omit<IPortalHeaderProps, 'languages' | 'language' | 'onLanguageChange'>;
}

export type { ILanguage, ILanguageControlProps, ILanguagePageProps };
