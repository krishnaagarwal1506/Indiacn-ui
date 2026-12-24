import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  MegaMenuDefault,
  MegaMenuFramedCategories,
  MegaMenuFramedPromo,
  MegaMenuGrid,
  MegaMenuWithPromo,
} from '@/components/examples/mega-menu-demo';
import {
  MegaMenu,
  MegaMenuContent,
  MegaMenuGroup,
  MegaMenuGroupItem,
  MegaMenuGroups,
  MegaMenuItem,
  MegaMenuList,
  MegaMenuTrigger,
} from '@/components/ui/mega-menu';

// jsdom has no ResizeObserver, which Radix uses to size the open layer.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeAll(() => vi.stubGlobal('ResizeObserver', ResizeObserverStub));
afterAll(() => vi.unstubAllGlobals());

describe('MegaMenu', () => {
  it('is a named navigation landmark with its panel closed', () => {
    render(<MegaMenuDefault />);

    expect(screen.getByRole('navigation', { name: 'Categories example' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Services' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
  });

  it('opens with the keyboard and closes on Escape, returning focus to the trigger', async () => {
    const user = userEvent.setup();
    render(<MegaMenuGrid />);
    const trigger = screen.getByRole('button', { name: 'All services' });

    await user.tab();
    expect(trigger).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    const link = await screen.findByRole('link', { name: 'Birth certificate' });
    link.focus();
    await user.keyboard('{Escape}');

    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
    expect(trigger).toHaveFocus();
  });

  it('names each list by its column title and adds no headings', async () => {
    const user = userEvent.setup();
    render(<MegaMenuGrid />);
    await user.click(screen.getByRole('button', { name: 'All services' }));

    const list = await screen.findByRole('list', { name: 'Transport' });
    expect(within(list).getAllByRole('link')).toHaveLength(3);
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('switches category with the arrow keys', async () => {
    const user = userEvent.setup();
    render(<MegaMenuDefault />);
    await user.click(screen.getByRole('button', { name: 'Services' }));

    const first = await screen.findByRole('tab', { name: 'Citizens' });
    expect(screen.getByRole('tablist', { name: 'Audience' })).toHaveAttribute(
      'aria-orientation',
      'vertical',
    );
    expect(screen.getByRole('list', { name: 'Transport' })).toBeInTheDocument();

    first.focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('tab', { name: 'Business' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByRole('list', { name: 'Transport' })).not.toBeInTheDocument();
  });

  it('closes when a link is followed and marks the current page', async () => {
    const user = userEvent.setup();
    render(
      <MegaMenu>
        <MegaMenuList>
          <MegaMenuItem>
            <MegaMenuTrigger>Services</MegaMenuTrigger>
            <MegaMenuContent>
              <MegaMenuGroups>
                <MegaMenuGroup title='Land'>
                  <MegaMenuGroupItem href='#records' active description='Search by plot'>
                    Records
                  </MegaMenuGroupItem>
                </MegaMenuGroup>
              </MegaMenuGroups>
            </MegaMenuContent>
          </MegaMenuItem>
        </MegaMenuList>
      </MegaMenu>,
    );
    const trigger = screen.getByRole('button', { name: 'Services' });
    await user.click(trigger);

    const link = await screen.findByRole('link', { name: /Records/ });
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(link).toHaveTextContent('Search by plot');

    await user.click(link);
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
  });

  it('passes the framed layout to the regions inside the panel', async () => {
    const user = userEvent.setup();
    render(<MegaMenuFramedCategories />);
    await user.click(screen.getByRole('button', { name: 'Services' }));

    expect(await screen.findByRole('tablist')).toHaveClass('border', 'rounded-[0.75rem]');
  });

  it.each([
    ['categories', MegaMenuDefault],
    ['grid', MegaMenuGrid],
    ['promo', MegaMenuWithPromo],
    ['framed categories', MegaMenuFramedCategories],
    ['framed promo', MegaMenuFramedPromo],
  ])('has no accessibility violations with the %s panel open', async (_name, Demo) => {
    const user = userEvent.setup();
    const { container } = render(<Demo />);
    await user.click(screen.getAllByRole('button')[0]);
    await screen.findAllByRole('link');

    expect(await axe(container)).toHaveNoViolations();
  });
});
