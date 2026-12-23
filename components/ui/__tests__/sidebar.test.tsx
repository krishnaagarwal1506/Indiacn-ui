import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Home } from 'lucide-react';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  SidebarCollapsed,
  SidebarDefault,
  SidebarProfile,
} from '@/components/examples/sidebar-demo';
import {
  Sidebar,
  SidebarContent,
  SidebarExpanded,
  SidebarGroup,
  SidebarItem,
  SidebarToggle,
} from '@/components/ui/sidebar';

// jsdom has no ResizeObserver, which Radix uses to size the open layer.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeAll(() => vi.stubGlobal('ResizeObserver', ResizeObserverStub));
afterAll(() => vi.unstubAllGlobals());

describe('Sidebar', () => {
  it('labels its navigation and lists, and marks the current page', () => {
    render(<SidebarDefault />);

    const nav = screen.getByRole('navigation', { name: 'Services' });
    expect(within(nav).getByRole('list', { name: 'Account' })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(nav).getByRole('link', { name: 'My account' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('renders a link, a button or the given child element', () => {
    render(
      <Sidebar>
        <SidebarGroup>
          <SidebarItem href='/a'>Link</SidebarItem>
          <SidebarItem>Action</SidebarItem>
          <SidebarItem asChild icon={<Home data-testid='icon' />}>
            <a href='/b' data-router='yes'>
              Routed
            </a>
          </SidebarItem>
        </SidebarGroup>
      </Sidebar>,
    );

    expect(screen.getByRole('link', { name: 'Link' })).toHaveAttribute('href', '/a');
    expect(screen.getByRole('button', { name: 'Action' })).toHaveAttribute('type', 'button');
    const routed = screen.getByRole('link', { name: 'Routed' });
    expect(routed).toHaveAttribute('data-router', 'yes');
    expect(routed).toContainElement(screen.getByTestId('icon'));
  });

  it('folds nested items', async () => {
    const user = userEvent.setup();
    render(<SidebarDefault />);
    const parent = screen.getByRole('button', { name: 'Applications' });

    expect(parent).toHaveAttribute('aria-expanded', 'true');
    parent.focus();
    await user.keyboard('{Enter}');

    expect(parent).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('link', { name: 'Approved' })).not.toBeInTheDocument();
  });

  it('collapses to a rail that keeps every name, with focus on the toggle', async () => {
    const user = userEvent.setup();
    render(<SidebarDefault />);

    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }));

    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Dashboard' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Notifications/ })).toContainElement(
      screen.getByRole('img', { name: '3 unread' }),
    );
  });

  it('opens nested items in a flyout on the rail and returns focus on Escape', async () => {
    const user = userEvent.setup();
    render(<SidebarCollapsed />);
    const parent = screen.getByRole('button', { name: 'Applications' });

    await user.click(parent);
    const flyout = await screen.findByRole('dialog', { name: 'Applications' });
    expect(within(flyout).getByRole('link', { name: 'Approved' })).toBeVisible();

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(parent).toHaveFocus();
  });

  it('names a rail link in a tooltip on focus', async () => {
    const user = userEvent.setup();
    render(
      <Sidebar collapsed>
        <SidebarGroup>
          <SidebarItem href='/' icon={<Home />}>
            Home
          </SidebarItem>
        </SidebarGroup>
      </Sidebar>,
    );

    await user.tab();
    expect(screen.getByRole('link', { name: 'Home' })).toHaveFocus();
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Home');
    // The link already has this name, so it is not repeated as a description.
    expect(screen.getByRole('link')).not.toHaveAttribute('aria-describedby');
  });

  it('can be controlled, and hides expanded-only content on the rail', async () => {
    const user = userEvent.setup();
    const onCollapsedChange = vi.fn();
    const ui = (collapsed: boolean) => (
      <Sidebar collapsed={collapsed} onCollapsedChange={onCollapsedChange}>
        <SidebarToggle />
        <SidebarExpanded>
          <input aria-label='Search' />
        </SidebarExpanded>
        <SidebarContent />
      </Sidebar>
    );
    const { rerender } = render(ui(false));

    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('textbox', { name: 'Search' })).toBeInTheDocument();

    rerender(ui(true));
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('opens the account menu from the kebab, and from the avatar on the rail', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<SidebarDefault />);
    await user.click(screen.getByRole('button', { name: 'Account options' }));
    expect(await screen.findByRole('menuitem', { name: 'View profile' })).toBeInTheDocument();
    unmount();

    render(<SidebarCollapsed />);
    await user.click(screen.getByRole('button', { name: 'Asha Rao: Account options' }));
    expect(await screen.findByRole('menuitem', { name: 'View profile' })).toBeInTheDocument();
  });

  it('throws when a part is used outside the sidebar', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<SidebarContent />)).toThrow(/inside <Sidebar>/);
    error.mockRestore();
  });

  it.each([
    ['organization', SidebarDefault],
    ['profile', SidebarProfile],
    ['collapsed', SidebarCollapsed],
  ])('has no accessibility violations in the %s layout', async (_name, Demo) => {
    const { container } = render(<Demo />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
