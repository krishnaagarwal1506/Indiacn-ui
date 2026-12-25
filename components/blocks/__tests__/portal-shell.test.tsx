import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { DashboardShell } from '@/components/blocks/portal-shell/dashboard-shell';
import { FlowActions, FlowHeader, FlowShell } from '@/components/blocks/portal-shell/flow-shell';
import { PortalHeader } from '@/components/blocks/portal-shell/portal-header';
import { PortalShell } from '@/components/blocks/portal-shell/portal-shell';
import { PageTitle } from '@/components/blocks/portal-shell/titles';

const NAV = [
  { label: 'My applications', href: '#a', icon: <svg aria-hidden />, active: true },
  { label: 'Profile', href: '#p', icon: <svg aria-hidden /> },
];
const USER = { name: 'Asha Rao', avatar: 'AR' };

describe('PortalShell', () => {
  it('sends the skip link to the main content', () => {
    render(
      <PortalShell footer={<footer>Foot</footer>}>
        <PageTitle>Home</PageTitle>
      </PortalShell>,
    );

    expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveAttribute(
      'href',
      '#main',
    );
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Foot');
  });

  it('reports a language change', async () => {
    const onLanguageChange = vi.fn();
    render(<PortalHeader onLanguageChange={onLanguageChange} />);

    await userEvent.click(screen.getByRole('button', { name: 'Language: English' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'हिन्दी' }));

    expect(onLanguageChange).toHaveBeenCalledWith('hi');
    expect(screen.getByRole('button', { name: 'Language: हिन्दी' })).toBeInTheDocument();
  });
});

describe('FlowShell', () => {
  it('shows the aside only in the column layout', () => {
    const { rerender } = render(<FlowShell aside='Brand'>Form</FlowShell>);
    expect(screen.queryByText('Brand')).not.toBeInTheDocument();

    rerender(
      <FlowShell layout='column' aside='Brand'>
        Form
      </FlowShell>,
    );
    expect(screen.getByRole('complementary')).toHaveTextContent('Brand');
  });

  it('moves focus to the heading of a new step when asked', () => {
    render(<FlowHeader title='Enter OTP' focusOnMount />);
    expect(screen.getByRole('heading', { level: 1, name: 'Enter OTP' })).toHaveFocus();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <FlowShell footer='Revenue Department'>
        <FlowHeader tone='success' title='Done' description='We sent you a receipt.' />
        <FlowActions>
          <button type='button'>Continue</button>
        </FlowActions>
      </FlowShell>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('DashboardShell', () => {
  it('marks the current page and opens the same links in a drawer', async () => {
    render(
      <DashboardShell nav={NAV} user={USER} navLabel='Account'>
        <PageTitle>My applications</PageTitle>
      </DashboardShell>,
    );

    expect(screen.getByRole('link', { name: 'My applications' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open Account menu' }));
    expect(
      within(screen.getByRole('dialog', { name: 'Account' })).getByRole('link', {
        name: 'Profile',
      }),
    ).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <DashboardShell nav={NAV} user={USER}>
        <PageTitle>My applications</PageTitle>
      </DashboardShell>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
