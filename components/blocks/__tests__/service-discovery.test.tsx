import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import {
  ServiceDiscoveryCategory,
  ServiceDiscoveryDetail,
  ServiceDiscoveryHomepage,
} from '@/components/examples/blocks/service-discovery-demo';

describe('service-discovery', () => {
  it('shows categories and recommendations on the homepage', () => {
    render(<ServiceDiscoveryHomepage />);

    expect(screen.getByText('24 services').closest('a')).toHaveTextContent('Health');
    expect(screen.getByText('Recommended for Ramesh Kumar').closest('section')).toHaveTextContent(
      '₹6,000 a year',
    );
  });

  it('filters a category', () => {
    render(<ServiceDiscoveryCategory />);
    expect(screen.getByText('8 services found')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Certificates · 2'));

    expect(screen.getByText('2 services found')).toBeInTheDocument();
  });

  it('links to each section of the service page', () => {
    render(<ServiceDiscoveryDetail />);

    const links = document.querySelectorAll<HTMLAnchorElement>('nav[aria-label="On this page"] a');
    expect(links).toHaveLength(4);
    for (const { hash } of links) {
      expect(document.getElementById(hash.slice(1))?.tagName).toBe('H2');
    }
  });

  it('shows the fees and one link to apply for the service', () => {
    render(<ServiceDiscoveryDetail />);

    expect(screen.getByText('₹20')).toBeInTheDocument();
    expect(screen.getByLabelText('Apply now for Birth Certificate')).toHaveAttribute(
      'href',
      '#apply',
    );
  });

  it.each([
    ['homepage', ServiceDiscoveryHomepage],
    ['category', ServiceDiscoveryCategory],
    ['detail', ServiceDiscoveryDetail],
  ])('has no accessibility violations: %s', async (_, Screen) => {
    render(<Screen />);
    // The header has its own tests.
    expect(await axe(screen.getByRole('main'))).toHaveNoViolations();
  });
});
