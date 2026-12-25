import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { MinistryFooter } from '@/components/blocks/ministry-homepage/ministry-footer';
import { MinistryQuickLinks } from '@/components/blocks/ministry-homepage/ministry-quick-links';
import { PortalHeader } from '@/components/blocks/portal-shell/portal-header';
import { PortalShell } from '@/components/blocks/portal-shell/portal-shell';
import { PageTitle } from '@/components/blocks/portal-shell/titles';
import { MinistryHomepageDefault } from '@/components/examples/blocks/ministry-homepage-demo';

describe('MinistryHomepage', () => {
  it('shows every section under one h1', () => {
    render(<MinistryHomepageDefault />);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    for (const name of ['About the ministry', 'Our ministers', 'Our services', 'Media']) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument();
    }
    const footer = within(screen.getByRole('contentinfo'));
    expect(footer.getByText('Last updated: 12 June 2026')).toBeInTheDocument();
    expect(footer.getByRole('link', { name: 'Privacy policy' })).toBeInTheDocument();
  });

  // The four sections have their own checks; the whole page takes axe too long in CI.
  it('has no accessibility violations in the page frame, quick links and footer', async () => {
    const { container } = render(
      <PortalShell
        header={<PortalHeader title='Ministry' />}
        footer={
          <MinistryFooter
            name='Ministry'
            copyright='© 2026'
            address='New Delhi'
            social={[{ platform: 'x', href: '#x' }]}
            columns={[{ title: 'Help', links: [{ label: 'Contact us', href: '#c' }] }]}
            policies={[{ label: 'Privacy policy', href: '#p' }]}
          />
        }
      >
        <PageTitle>Ministry</PageTitle>
        <MinistryQuickLinks
          title='Work with us'
          links={[{ title: 'Jobs', description: 'Open jobs.', href: '#j', linkLabel: 'View' }]}
        />
      </PortalShell>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
