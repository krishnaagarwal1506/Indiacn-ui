'use client';

import { ArrowRight } from 'lucide-react';
import { ComponentProps, ReactNode, useId } from 'react';

import { type IMinistryAboutProps, MinistryAbout } from '@/components/blocks/ministry-about';
import { type IMinistryHeroProps, MinistryHero } from '@/components/blocks/ministry-hero';
import { type IMinistryMediaProps, MinistryMedia } from '@/components/blocks/ministry-media';
import {
  type IMinistryServicesProps,
  MinistryServices,
} from '@/components/blocks/ministry-services';
import {
  type IPortalHeaderProps,
  PortalHeader,
  PortalShell,
  SectionTitle,
  SubsectionTitle,
} from '@/components/blocks/portal-shell';
import { Card } from '@/components/ui/card';
import {
  Footer,
  FooterAttribution,
  FooterBody,
  FooterBottom,
  FooterBottomLink,
  FooterBrand,
  FooterColumn,
  FooterColumns,
  FooterLink,
} from '@/components/ui/footer';
import { Link } from '@/components/ui/link';
import { SocialLink, SocialLinkList, type TSocialPlatform } from '@/components/ui/social-link';
import { Body2, Label1 } from '@/components/ui/typography';

/*
 * Home page of a ministry, after UX4G's website templates 1 to 3, built from
 * the four ministry blocks, `PortalHeader` and `Footer`. The links to jobs and
 * tenders of template 1 are the `quickLinks` cards.
 */

interface IMinistryQuickLink {
  title: string;
  description: string;
  href: string;
  linkLabel: string;
}

interface IMinistryFooterLink {
  label: string;
  href: string;
}

interface IMinistryFooterProps extends ComponentProps<typeof Footer> {
  name: string;
  columns: { title: string; links: IMinistryFooterLink[] }[];
  copyright: string;
  address?: ReactNode;
  tagline?: string;
  social?: { platform: TSocialPlatform; href: string }[];
  policies?: IMinistryFooterLink[];
  /** Date the site was last updated. */
  lastUpdated?: string;
}

/** Footer of a ministry website, built from `Footer`. */
function MinistryFooter({
  name,
  columns,
  copyright,
  address,
  tagline,
  social,
  policies,
  lastUpdated,
  ...props
}: IMinistryFooterProps) {
  return (
    <Footer {...props}>
      <FooterBody>
        <FooterBrand tagline={tagline}>
          <Label1 className='text-primary text-base leading-6 font-semibold'>{name}</Label1>
          {social && (
            <SocialLinkList aria-label='Social media'>
              {social.map(({ platform, href }) => (
                <SocialLink
                  key={platform}
                  platform={platform}
                  href={href}
                  variant='tonal'
                  color='mono'
                />
              ))}
            </SocialLinkList>
          )}
        </FooterBrand>
        <FooterColumns>
          {columns.map(({ title, links }) => (
            <FooterColumn key={title} title={title}>
              {links.map(({ label, href }) => (
                <FooterLink key={label} href={href}>
                  {label}
                </FooterLink>
              ))}
            </FooterColumn>
          ))}
        </FooterColumns>
        <FooterAttribution>
          {address && (
            <>
              <Label1 className='text-neutral font-semibold'>Address</Label1>
              <Body2 className='text-neutral-700'>{address}</Body2>
            </>
          )}
          {lastUpdated && <Body2 className='text-neutral-700'>Last updated: {lastUpdated}</Body2>}
        </FooterAttribution>
      </FooterBody>
      <FooterBottom
        actions={policies?.map(({ label, href }) => (
          <FooterBottomLink key={label} href={href}>
            {label}
          </FooterBottomLink>
        ))}
      >
        {copyright}
      </FooterBottom>
    </Footer>
  );
}

/** Cards that lead to other parts of the site, such as jobs and tenders. */
function MinistryQuickLinks({ links, title }: { links: IMinistryQuickLink[]; title: string }) {
  const id = useId();

  return (
    <section aria-labelledby={id} className='bg-neutral-0'>
      <div className='mobile:px-4 mobile:py-8 mx-auto flex max-w-[75rem] flex-col gap-6 px-6 py-12'>
        <SectionTitle id={id} className='text-2xl leading-8'>
          {title}
        </SectionTitle>
        <ul role='list' className='grid gap-4 md:grid-cols-3'>
          {links.map(({ title: linkTitle, description, href, linkLabel }) => (
            <li key={linkTitle}>
              <Card className='h-full gap-2 p-6'>
                <SubsectionTitle>{linkTitle}</SubsectionTitle>
                <Body2 className='text-neutral-700'>{description}</Body2>
                <Link
                  href={href}
                  size='s'
                  suffixIcon={<ArrowRight aria-hidden />}
                  className='mobile:min-h-11 mt-auto'
                >
                  {linkLabel}
                </Link>
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

interface IMinistryHomepageProps {
  header: IPortalHeaderProps;
  hero: IMinistryHeroProps;
  footer: IMinistryFooterProps;
  about?: IMinistryAboutProps;
  services?: IMinistryServicesProps;
  media?: IMinistryMediaProps;
  quickLinks?: IMinistryQuickLink[];
  quickLinksTitle?: string;
}

/** Full home page. Leave a section out to hide it. */
function MinistryHomepage({
  header,
  hero,
  footer,
  about,
  services,
  media,
  quickLinks,
  quickLinksTitle = 'Work with us',
}: IMinistryHomepageProps) {
  return (
    <PortalShell
      header={<PortalHeader {...header} />}
      footer={<MinistryFooter {...footer} />}
      mainClassName='mobile:p-0 max-w-none p-0'
    >
      <MinistryHero {...hero} />
      {about && <MinistryAbout {...about} />}
      {services && <MinistryServices {...services} />}
      {media && <MinistryMedia {...media} />}
      {quickLinks && quickLinks.length > 0 && (
        <MinistryQuickLinks links={quickLinks} title={quickLinksTitle} />
      )}
    </PortalShell>
  );
}

export type {
  IMinistryFooterLink,
  IMinistryFooterProps,
  IMinistryHomepageProps,
  IMinistryQuickLink,
};
export { MinistryFooter, MinistryHomepage, MinistryQuickLinks };
