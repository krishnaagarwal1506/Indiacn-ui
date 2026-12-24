'use client';

import { ChevronDown, Globe } from 'lucide-react';
import { ReactNode, useId, useRef, useState } from 'react';

import {
  FlowHeader,
  FlowShell,
  PortalHeader,
  type IFlowShellProps,
  type IPortalHeaderProps,
} from '@/components/blocks/portal-shell';
import { Alert, AlertDescription, AlertFooter, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import {
  Dropdown,
  DropdownContent,
  DropdownRadioGroup,
  DropdownRadioItem,
  DropdownTrigger,
} from '@/components/ui/dropdown';
import { Body2, Label1 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 Language Switcher: a selector, an inline toggle above a form, and a notice for a page
 * that is not translated.
 *
 * Departures from 3.4: every language name carries its own `lang`, so a screen reader changes
 * voice for it; and there is no "Translate with browser" button, because a page cannot start the
 * browser's translation. The notice says so in words.
 */

const DEFAULT_VISIBLE = 5;

interface ILanguage {
  /** BCP 47 code, such as `hi`. */
  code: string;
  /** Name in the language itself, such as "हिन्दी". */
  label: string;
  /** Name in the language of the page, such as "Hindi". */
  name: string;
}

/** A language in its own script, marked up so that it is read with the right voice. */
function LanguageName({ language: { code, label } }: { language: ILanguage }) {
  return (
    <div lang={code} dir='auto' className='inline'>
      {label}
    </div>
  );
}

interface ILanguageControlProps {
  languages: ILanguage[];
  /** Code of the language in use. */
  value: string;
  /** Load the translation, and set `lang` on the `html` element to match. */
  onValueChange: (code: string) => void;
}

interface ILanguageSelectProps extends ILanguageControlProps {
  /** Visible label above the control. */
  label?: string;
}

/** The language in use, on a button that opens the full list. */
function LanguageSelect({
  languages,
  value,
  onValueChange,
  label = 'Interface language',
}: ILanguageSelectProps) {
  const baseId = useId();
  const current = languages.find(({ code }) => code === value) ?? languages[0];

  return (
    <div className='flex flex-col gap-1'>
      <Label1 id={`${baseId}-label`} className='text-neutral'>
        {label}
      </Label1>
      <Dropdown>
        <DropdownTrigger asChild>
          <button
            type='button'
            aria-labelledby={`${baseId}-label ${baseId}-value`}
            className='bg-neutral-0 text-neutral focus-visible:shadow-focus-ring flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-md border border-neutral-200 px-3 text-start transition-colors hover:border-neutral-300 focus-visible:outline-hidden motion-reduce:transition-none'
          >
            <Globe aria-hidden className='size-5 shrink-0 text-neutral-700' />
            <div id={`${baseId}-value`} className='min-w-0 flex-1'>
              {current && <LanguageName language={current} />}
            </div>
            <ChevronDown aria-hidden className='size-5 shrink-0' />
          </button>
        </DropdownTrigger>
        <DropdownContent className='max-h-[min(24rem,var(--radix-dropdown-menu-content-available-height))] w-(--radix-dropdown-menu-trigger-width)'>
          <DropdownRadioGroup value={current?.code} onValueChange={onValueChange}>
            {languages.map(language => (
              <DropdownRadioItem key={language.code} value={language.code}>
                <div className='flex flex-wrap gap-x-2'>
                  <LanguageName language={language} />
                  {language.name !== language.label && (
                    <Label1 className='text-neutral-700'>({language.name})</Label1>
                  )}
                </div>
              </DropdownRadioItem>
            ))}
          </DropdownRadioGroup>
        </DropdownContent>
      </Dropdown>
    </div>
  );
}

interface ILanguageChipProps {
  code: string;
  label: string;
  selected: boolean;
  onSelect: (code: string) => void;
}

/** One language of the toggle. */
function LanguageChip({ code, label, selected, onSelect }: ILanguageChipProps) {
  const handleSelect = () => {
    if (!selected) onSelect(code);
  };

  return (
    <Chip
      type='choice'
      lang={code}
      selected={selected}
      onSelectedChange={handleSelect}
      className='mobile:min-h-11 mobile:px-3'
    >
      {label}
    </Chip>
  );
}

interface ILanguageToggleProps extends ILanguageControlProps {
  /** Languages shown before "more". The one in use is always shown. */
  visible?: number;
  className?: string;
  'aria-label'?: string;
}

/** Languages as a row of buttons, for the top of a form or an article. */
function LanguageToggle({
  className,
  languages,
  value,
  onValueChange,
  visible = DEFAULT_VISIBLE,
  'aria-label': ariaLabel = 'Language',
}: ILanguageToggleProps) {
  const groupRef = useRef<HTMLDivElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const shown = isExpanded
    ? languages
    : languages.filter(({ code }, index) => index < visible || code === value);
  const hiddenCount = languages.length - shown.length;
  const handleExpand = () => {
    setIsExpanded(true);
    // The button goes away, so focus moves to the first language it was hiding.
    const next = shown.findIndex(({ code }, index) => code !== languages[index].code);
    const index = next === -1 ? shown.length : next;
    requestAnimationFrame(() =>
      groupRef.current?.querySelectorAll<HTMLElement>('[data-slot=chip]')[index]?.focus(),
    );
  };

  return (
    <div
      ref={groupRef}
      role='group'
      aria-label={ariaLabel}
      className={cn('flex flex-wrap items-center gap-2', className)}
    >
      {shown.map(({ code, label }) => (
        <LanguageChip
          key={code}
          code={code}
          label={label}
          selected={code === value}
          onSelect={onValueChange}
        />
      ))}
      {hiddenCount > 0 && (
        <Button
          variant='text'
          size='s'
          aria-label={`Show ${hiddenCount} more ${hiddenCount === 1 ? 'language' : 'languages'}`}
          className='mobile:min-h-11'
          onClick={handleExpand}
        >
          {`+${hiddenCount} more`}
        </Button>
      )}
    </div>
  );
}

interface ILanguagePageProps
  extends Pick<IFlowShellProps, 'layout' | 'aside' | 'footer'>,
    ILanguageControlProps {
  /** Props of the portal header, such as `title` and `links`. */
  header?: Omit<IPortalHeaderProps, 'languages' | 'language' | 'onLanguageChange'>;
}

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

export type {
  ILanguage,
  ILanguageFormPageProps,
  ILanguageSelectorPageProps,
  ILanguageUnavailablePageProps,
};
export {
  LanguageFormPage,
  LanguageName,
  LanguageSelect,
  LanguageSelectorPage,
  LanguageToggle,
  LanguageUnavailablePage,
};
