import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { MinistryHomepage } from '@/components/blocks/ministry-homepage';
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

  it('leaves out the sections it gets no data for', () => {
    render(
      <MinistryHomepage
        header={{ title: 'Ministry' }}
        hero={{ title: 'Welcome' }}
        footer={{ name: 'Ministry', columns: [], copyright: '© 2026' }}
      />,
    );

    expect(within(screen.getByRole('main')).queryByRole('heading', { level: 2 })).toBeNull();
  });

  // The four sections have their own checks; the whole page takes axe too long in CI.
  it('has no accessibility violations in the page frame, quick links and footer', async () => {
    const { container } = render(
      <MinistryHomepage
        header={{ title: 'Ministry' }}
        hero={{ title: 'Welcome' }}
        quickLinks={[{ title: 'Jobs', description: 'Open jobs.', href: '#j', linkLabel: 'View' }]}
        footer={{
          name: 'Ministry',
          copyright: '© 2026',
          address: 'New Delhi',
          social: [{ platform: 'x', href: '#x' }],
          columns: [{ title: 'Help', links: [{ label: 'Contact us', href: '#c' }] }],
          policies: [{ label: 'Privacy policy', href: '#p' }],
        }}
      />,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
