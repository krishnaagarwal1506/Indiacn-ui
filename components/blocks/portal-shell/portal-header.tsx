'use client';

import { Landmark } from 'lucide-react';
import { ComponentProps, ReactNode, useCallback, useState } from 'react';

import {
  Navbar,
  NavbarActions,
  NavbarBrand,
  NavbarLanguage,
  NavbarLink,
  NavbarMain,
  NavbarNav,
  NavbarSeparator,
  NavbarSkipLink,
  NavbarTextSize,
  NavbarToggle,
  NavbarUtilityBar,
} from '@/components/ui/navbar';
import { Label1, Label3 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

const DEFAULT_LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
];

interface IPortalLink {
  label: string;
  href: string;
  active?: boolean;
}

const NO_LINKS: IPortalLink[] = [];

interface IPortalHeaderProps extends Omit<ComponentProps<'header'>, 'title'> {
  /** Name of the portal. */
  title?: string;
  /** Department, under the name. */
  subtitle?: string;
  /** Emblem or logo, about 40px tall. */
  logo?: ReactNode;
  homeHref?: string;
  links?: IPortalLink[];
  /** Buttons at the end of the main bar. */
  actions?: ReactNode;
  languages?: { code: string; label: string }[];
  /** Selected language. Leave unset to let the header keep its own state. */
  language?: string;
  onLanguageChange?: (code: string) => void;
}

/** Government bar and portal header. The skip link targets the `#main` that the shells render. */
function PortalHeader({
  className,
  title = 'National Services Portal',
  subtitle = 'Government of India',
  logo = <Landmark aria-hidden className='text-primary size-8' />,
  homeHref = '#',
  links = NO_LINKS,
  actions,
  languages = DEFAULT_LANGUAGES,
  language: languageProp,
  onLanguageChange,
  ...props
}: IPortalHeaderProps) {
  const [uncontrolled, setUncontrolled] = useState(languages[0]?.code ?? 'en');
  const handleLanguage = useCallback(
    (code: string) => {
      setUncontrolled(code);
      onLanguageChange?.(code);
    },
    [onLanguageChange],
  );

  return (
    <Navbar className={cn('relative z-20', className)} {...props}>
      <NavbarUtilityBar>
        <NavbarSkipLink />
        <div className='mobile:hidden contents'>
          <NavbarTextSize />
          <NavbarSeparator />
        </div>
        <NavbarLanguage
          languages={languages}
          value={languageProp ?? uncontrolled}
          onSelect={handleLanguage}
        />
      </NavbarUtilityBar>
      <NavbarMain className='relative'>
        <NavbarBrand href={homeHref} className='min-w-0 shrink'>
          <div className='flex shrink-0 items-center [&>*]:max-h-10'>{logo}</div>
          <div className='flex min-w-0 flex-col'>
            <Label1 className='text-neutral truncate font-semibold'>{title}</Label1>
            <Label3 className='truncate text-neutral-700'>{subtitle}</Label3>
          </div>
        </NavbarBrand>
        {links.length > 0 && (
          <NavbarNav>
            {links.map(({ label, href, active }) => (
              <NavbarLink key={label} href={href} active={active}>
                {label}
              </NavbarLink>
            ))}
          </NavbarNav>
        )}
        {(actions || links.length > 0) && (
          <NavbarActions>
            {actions}
            {links.length > 0 && <NavbarToggle />}
          </NavbarActions>
        )}
      </NavbarMain>
    </Navbar>
  );
}

export type { IPortalHeaderProps, IPortalLink };
export { PortalHeader };
