'use client';

import { Check, CircleAlert, Clock, Info, Landmark, Lock, Menu, X } from 'lucide-react';
import { ComponentProps, ReactNode, useCallback, useEffect, useRef, useState } from 'react';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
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
import {
  Body2,
  Display1,
  Headline2,
  Headline3,
  Label1,
  Label2,
  Label3,
} from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * The page frames every UX4G 3.4 pattern sits in: the government header, the
 * card / column / full layouts of its form patterns (`identity-access-layout`),
 * and the 256px-sidebar dashboard (`dashboard-layout-container`).
 */

const FOCUS = 'focus-visible:shadow-focus-ring focus-visible:outline-hidden';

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

interface IPortalShellProps extends ComponentProps<'div'> {
  /** Replaces the default `PortalHeader`. Pass `null` for none. */
  header?: ReactNode;
  footer?: ReactNode;
  /** Classes for the `<main>` element. */
  mainClassName?: string;
}

/** A plain portal page: header, `<main>` up to 1200px wide, optional footer. */
function PortalShell({
  className,
  header = <PortalHeader />,
  footer,
  mainClassName,
  children,
  ...props
}: IPortalShellProps) {
  return (
    <div className={cn('flex min-h-dvh flex-col bg-neutral-50', className)} {...props}>
      {header}
      <main
        id='main'
        tabIndex={-1}
        className={cn(
          'mobile:px-4 mobile:py-6 mx-auto w-full max-w-[75rem] flex-1 px-6 py-8 outline-none',
          mainClassName,
        )}
      >
        {children}
      </main>
      {footer}
    </div>
  );
}

/** The page `h1`, at UX4G's heading-l size. Use one per page. */
function PageTitle({ className, ...props }: ComponentProps<'h1'>) {
  return (
    <Display1
      className={cn('text-neutral m-0 text-2xl leading-8 font-semibold tracking-normal', className)}
      {...props}
    />
  );
}

/** Heading of a section of the page, an `h2`. */
function SectionTitle({ className, ...props }: ComponentProps<'h2'>) {
  return (
    <Headline2
      className={cn('text-neutral m-0 text-lg leading-6 font-semibold tracking-normal', className)}
      {...props}
    />
  );
}

/** Heading inside a section, such as the title of a card, an `h3`. */
function SubsectionTitle({ className, ...props }: ComponentProps<'h3'>) {
  return (
    <Headline3
      className={cn(
        'text-neutral m-0 text-base leading-6 font-semibold tracking-normal',
        className,
      )}
      {...props}
    />
  );
}

type TFlowLayout = 'card' | 'column' | 'full';
type TFlowSize = 'm' | 'l';

/** UX4G caps the form box at 550px; `l` is for tables, uploads and side-by-side fields. */
const FLOW_WIDTHS: Record<TFlowSize, string> = { m: 'max-w-[34.375rem]', l: 'max-w-[50rem]' };

interface IFlowShellProps extends ComponentProps<'div'> {
  /** `card` raises the form, `column` puts `aside` beside it, `full` leaves it on the page. */
  layout?: TFlowLayout;
  size?: TFlowSize;
  /** Brand panel of the `column` layout. Hidden on small screens, so keep it supplementary. */
  aside?: ReactNode;
  header?: ReactNode;
  /** Line under the form, such as the department or a help link. */
  footer?: ReactNode;
}

/** One step of a citizen flow, in UX4G's card, column or full-screen layout. */
function FlowShell({
  className,
  layout = 'card',
  size = 'm',
  aside,
  header = <PortalHeader />,
  footer,
  children,
  ...props
}: IFlowShellProps) {
  const box = (
    <div
      className={cn(
        'my-auto flex w-full flex-col gap-6',
        FLOW_WIDTHS[size],
        layout === 'card' && 'bg-neutral-0 mobile:p-4 shadow-l2 rounded-xl p-6',
      )}
    >
      {children}
    </div>
  );
  const foot = footer && <div className='pt-8 text-center text-sm text-neutral-700'>{footer}</div>;

  return (
    <div
      className={cn(
        'flex min-h-dvh flex-col',
        layout === 'card' ? 'bg-neutral-50' : 'bg-neutral-0',
        className,
      )}
      {...props}
    >
      {header}
      <div className='flex flex-1'>
        {layout === 'column' && aside && (
          <aside className='bg-primary text-primary-foreground hidden w-1/2 flex-col justify-center p-12 lg:flex'>
            {aside}
          </aside>
        )}
        <main
          id='main'
          tabIndex={-1}
          className='mobile:px-4 mobile:py-6 flex min-w-0 flex-1 flex-col items-center px-6 py-8 outline-none'
        >
          {box}
          {foot}
        </main>
      </div>
    </div>
  );
}

type TFlowTone = 'success' | 'error' | 'warning' | 'info' | 'locked' | 'pending';

const TONE_STYLES: Record<TFlowTone, { ring: string; disc: string; Icon: typeof Check }> = {
  success: { ring: 'bg-success-100', disc: 'bg-success text-success-foreground', Icon: Check },
  error: { ring: 'bg-error-100', disc: 'bg-error text-error-foreground', Icon: X },
  warning: {
    ring: 'bg-warning-100',
    disc: 'bg-warning text-warning-foreground',
    Icon: CircleAlert,
  },
  info: { ring: 'bg-info-100', disc: 'bg-info text-info-foreground', Icon: Info },
  locked: { ring: 'bg-error-100', disc: 'bg-error text-error-foreground', Icon: Lock },
  pending: { ring: 'bg-primary-100', disc: 'bg-primary text-primary-foreground', Icon: Clock },
};

interface IFlowHeaderProps extends Omit<ComponentProps<'div'>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  /** Adds the 64px result badge and centres the text. */
  tone?: TFlowTone;
  /**
   * Moves focus to the heading when it appears, so a screen reader hears the new step. Set it
   * on every step after the first.
   */
  focusOnMount?: boolean;
}

/** Heading of a flow step (the page `h1`), with an optional result badge. */
function FlowHeader({
  className,
  title,
  description,
  tone,
  focusOnMount = false,
  ...props
}: IFlowHeaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const style = tone && TONE_STYLES[tone];

  useEffect(() => {
    if (focusOnMount) rootRef.current?.querySelector('h1')?.focus();
  }, [focusOnMount]);

  return (
    <div
      ref={rootRef}
      className={cn('flex flex-col gap-2', tone && 'items-center text-center', className)}
      {...props}
    >
      {style && (
        <div
          aria-hidden
          className={cn('mb-4 flex size-16 items-center justify-center rounded-full', style.ring)}
        >
          <div className={cn('flex size-10 items-center justify-center rounded-full', style.disc)}>
            <style.Icon className='size-6' />
          </div>
        </div>
      )}
      <PageTitle tabIndex={-1} className='outline-none'>
        {title}
      </PageTitle>
      {description && <Body2 className='text-neutral-700'>{description}</Body2>}
    </div>
  );
}

/** Buttons that end a step. Full width and stacked on small screens, primary first in the DOM. */
function FlowActions({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'mobile:flex-col mobile:items-stretch flex flex-row-reverse items-center justify-between gap-3 border-t border-neutral-100 pt-6',
        className,
      )}
      {...props}
    />
  );
}

interface IDashboardNavItem {
  label: string;
  href: string;
  icon: ReactNode;
  active?: boolean;
  /** Count or other mark after the label. Give it text a screen reader can use. */
  badge?: ReactNode;
}

interface IDashboardUser {
  name: string;
  /** Initials, or your own `Avatar`. */
  avatar: ReactNode;
  /** Role or department. */
  description?: string;
}

interface IDashboardShellProps extends ComponentProps<'div'> {
  nav: IDashboardNavItem[];
  user: IDashboardUser;
  /** Actions such as Help and Sign out, at the bottom of the sidebar. */
  navFooter?: ReactNode;
  navLabel?: string;
  header?: ReactNode;
}

/** The person and the links. Shared by the sidebar and the drawer. */
function DashboardNav({
  nav,
  user,
  navFooter,
  navLabel,
}: Pick<IDashboardShellProps, 'nav' | 'user' | 'navFooter' | 'navLabel'>) {
  return (
    <div className='flex h-full flex-col gap-6'>
      <div className='flex flex-col items-center gap-2 border-b border-neutral-100 pb-6 text-center'>
        <div aria-hidden>
          {typeof user.avatar === 'string' ? (
            <Avatar size='l'>
              <AvatarFallback>{user.avatar}</AvatarFallback>
            </Avatar>
          ) : (
            user.avatar
          )}
        </div>
        <div className='flex flex-col'>
          <Label1 className='text-neutral font-semibold'>{user.name}</Label1>
          {user.description && <Label2 className='text-neutral-700'>{user.description}</Label2>}
        </div>
      </div>
      <nav aria-label={navLabel}>
        <ul className='flex flex-col gap-2'>
          {nav.map(({ label, href, icon, active, badge }) => (
            <li key={label}>
              <a
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex min-h-11 items-center gap-3 rounded-md px-3 py-2 no-underline transition-colors [&>svg]:size-5 [&>svg]:shrink-0',
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'text-neutral hover:bg-neutral-100',
                  FOCUS,
                )}
              >
                {icon}
                <Label1 className='min-w-0 flex-1'>{label}</Label1>
                {badge}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {navFooter && <div className='mt-auto flex flex-col gap-2 pt-6'>{navFooter}</div>}
    </div>
  );
}

/** Signed-in area: a 256px sidebar, which becomes a drawer below 1024px, and the page content. */
function DashboardShell({
  className,
  nav,
  user,
  navFooter,
  navLabel = 'Dashboard',
  header = <PortalHeader />,
  children,
  ...props
}: IDashboardShellProps) {
  const content = <DashboardNav nav={nav} user={user} navFooter={navFooter} navLabel={navLabel} />;
  const current = nav.find(({ active }) => active)?.label ?? navLabel;

  return (
    <div className={cn('flex min-h-dvh flex-col bg-neutral-50', className)} {...props}>
      {header}
      <div className='bg-neutral-0 flex items-center gap-3 border-b border-neutral-100 px-4 py-2 lg:hidden'>
        <Drawer>
          <DrawerTrigger asChild>
            <Button variant='text' iconButton aria-label={`Open ${navLabel} menu`}>
              <Menu />
            </Button>
          </DrawerTrigger>
          <DrawerContent side='left'>
            <DrawerHeader>
              <DrawerTitle>{navLabel}</DrawerTitle>
              <DrawerDescription className='sr-only'>Pages in this area</DrawerDescription>
            </DrawerHeader>
            <DrawerBody>{content}</DrawerBody>
          </DrawerContent>
        </Drawer>
        <Label1 aria-hidden className='text-neutral font-semibold'>
          {current}
        </Label1>
      </div>
      <div className='flex flex-1'>
        <aside className='bg-neutral-0 hidden w-64 shrink-0 border-r border-neutral-100 px-4 py-6 lg:block'>
          {content}
        </aside>
        <main
          id='main'
          tabIndex={-1}
          className='mobile:p-4 flex min-w-0 flex-1 flex-col gap-5 px-8 py-6 outline-none'
        >
          {children}
        </main>
      </div>
    </div>
  );
}

export type {
  IDashboardNavItem,
  IDashboardShellProps,
  IDashboardUser,
  IFlowHeaderProps,
  IFlowShellProps,
  IPortalHeaderProps,
  IPortalLink,
  TFlowLayout,
  TFlowTone,
};
export {
  DashboardShell,
  FlowActions,
  FlowHeader,
  FlowShell,
  PageTitle,
  PortalHeader,
  PortalShell,
  SectionTitle,
  SubsectionTitle,
};
