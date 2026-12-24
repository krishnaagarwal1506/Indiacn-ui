import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { SocialLink, SocialLinkList } from '@/components/ui/social-link';

const PLATFORMS = [
  'facebook',
  'x',
  'instagram',
  'youtube',
  'linkedin',
  'github',
  'whatsapp',
] as const;

describe('SocialLink', () => {
  it('names the platform and the new tab, and opens it safely', () => {
    render(<SocialLink platform='x' href='https://x.com/a' />);

    const link = screen.getByRole('link', {
      name: 'Visit us on X (Twitter) (opens in a new tab)',
    });
    expect(link).toHaveAttribute('href', 'https://x.com/a');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('takes a translated label', () => {
    render(<SocialLink platform='youtube' href='#a' label='यूट्यूब' />);

    expect(screen.getByRole('link', { name: 'यूट्यूब' })).toBeInTheDocument();
  });

  it('draws a different glyph for every platform', () => {
    render(
      <div>
        {PLATFORMS.map(platform => (
          <SocialLink key={platform} platform={platform} href='#a' />
        ))}
      </div>,
    );

    const paths = screen.getAllByRole('link').map(l => l.querySelector('path')?.getAttribute('d'));
    expect(new Set(paths).size).toBe(PLATFORMS.length);
  });

  it('uses the theme neutral for black marks and the brand colour for the rest', () => {
    render(
      <>
        <SocialLink platform='github' href='#a' label='github' color='brand' />
        <SocialLink platform='linkedin' href='#b' label='linkedin' color='brand' />
      </>,
    );

    const brandOf = (name: string) =>
      screen.getByRole('link', { name }).style.getPropertyValue('--social-brand');
    expect(brandOf('github')).toBe('var(--neutral)');
    expect(brandOf('linkedin')).toBe('#0a66c2');
  });

  it('keeps a 24px target on the smallest plain link', () => {
    render(<SocialLink platform='x' href='#a' size='s' />);

    expect(screen.getByRole('link')).toHaveClass('min-h-6', 'min-w-6');
  });

  it('lists links and reaches each with Tab', async () => {
    render(
      <SocialLinkList aria-label='Follow us'>
        <SocialLink platform='x' href='#a' />
        <SocialLink platform='github' href='#b' />
      </SocialLinkList>,
    );

    const list = screen.getByRole('list', { name: 'Follow us' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    await userEvent.tab();
    expect(screen.getAllByRole('link')[0]).toHaveFocus();
    await userEvent.tab();
    expect(screen.getAllByRole('link')[1]).toHaveFocus();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <SocialLinkList aria-label='Follow us'>
        {PLATFORMS.map(platform => (
          <SocialLink key={platform} platform={platform} href='#a' variant='filled' color='brand' />
        ))}
      </SocialLinkList>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
