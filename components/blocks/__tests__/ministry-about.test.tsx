import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { MinistryAbout } from '@/components/blocks/ministry-about/ministry-about';
import { MinistryAboutDefault } from '@/components/examples/blocks/ministry-about-demo';

describe('MinistryAbout', () => {
  it('names each profile link after the minister and role', () => {
    render(
      <MinistryAbout
        title='About us'
        ministers={[{ name: 'A Name', role: 'Minister of State', href: '#a' }]}
      >
        Text
      </MinistryAbout>,
    );

    expect(
      screen.getByRole('link', { name: 'View profile of A Name, Minister of State' }),
    ).toHaveAttribute('href', '#a');
  });

  it('hides the ministers when there are none', () => {
    render(<MinistryAbout title='About us'>Text</MinistryAbout>);

    expect(screen.queryByRole('heading', { name: 'Our ministers' })).not.toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<MinistryAboutDefault />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
