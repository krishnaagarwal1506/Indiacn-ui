import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import {
  MinistryServicesDefault,
  MinistryServicesSingle,
} from '@/components/examples/blocks/ministry-services-demo';

describe('MinistryServices', () => {
  it('switches category', async () => {
    render(<MinistryServicesDefault />);
    expect(screen.getByRole('link', { name: 'Pension' })).toHaveAttribute('href', '#pension');
    await userEvent.click(screen.getByRole('tab', { name: 'For businesses' }));

    expect(screen.getByRole('link', { name: 'Licences' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Pension' })).not.toBeInTheDocument();
  });

  it('shows one category without tabs', () => {
    render(<MinistryServicesSingle />);

    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Pension' })).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<MinistryServicesDefault />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
