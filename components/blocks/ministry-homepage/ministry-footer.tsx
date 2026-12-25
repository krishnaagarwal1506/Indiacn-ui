import { ComponentProps, ReactNode } from 'react';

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
import { SocialLink, SocialLinkList, type TSocialPlatform } from '@/components/ui/social-link';
import { Body2, Label1 } from '@/components/ui/typography';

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

export type { IMinistryFooterLink, IMinistryFooterProps };
export { MinistryFooter };
