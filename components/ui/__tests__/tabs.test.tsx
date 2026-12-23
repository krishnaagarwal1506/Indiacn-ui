import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsMore,
  TabsMoreItem,
  TabsTrigger,
} from '@/components/ui/tabs';

import type { ComponentProps } from 'react';

/** Radix Popper measures with ResizeObserver, which jsdom lacks. */
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeAll(() => {
  globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;
});

type TTabsProps = ComponentProps<typeof Tabs>;

/** Four tabs, the third disabled. */
function Basic(props: Partial<TTabsProps>) {
  return (
    <Tabs defaultValue='one' {...props}>
      <TabsList aria-label='Sections'>
        <TabsTrigger value='one'>One</TabsTrigger>
        <TabsTrigger value='two'>Two</TabsTrigger>
        <TabsTrigger value='three' disabled>
          Three
        </TabsTrigger>
        <TabsTrigger value='four'>Four</TabsTrigger>
      </TabsList>
      <TabsContent value='one'>Panel one</TabsContent>
      <TabsContent value='two'>Panel two</TabsContent>
      <TabsContent value='three'>Panel three</TabsContent>
      <TabsContent value='four'>Panel four</TabsContent>
    </Tabs>
  );
}

/** Two visible tabs and three more in the overflow menu. */
function WithMore(props: Partial<TTabsProps>) {
  return (
    <Tabs defaultValue='overview' {...props}>
      <TabsList aria-label='Workspace'>
        <TabsTrigger value='overview'>Overview</TabsTrigger>
        <TabsTrigger value='details'>Details</TabsTrigger>
        <TabsMore>
          <TabsMoreItem value='analytics'>Analytics</TabsMoreItem>
          <TabsMoreItem value='reports'>Reports</TabsMoreItem>
          <TabsMoreItem value='history' disabled>
            History
          </TabsMoreItem>
        </TabsMore>
      </TabsList>
      <TabsContent value='overview'>Overview panel</TabsContent>
      <TabsContent value='details'>Details panel</TabsContent>
      <TabsContent value='analytics'>Analytics panel</TabsContent>
      <TabsContent value='reports'>Reports panel</TabsContent>
      <TabsContent value='history'>History panel</TabsContent>
    </Tabs>
  );
}

/** Controlled tabs that mirror the value into the page. */
function Controlled({ onChange }: { onChange: (value: string) => void }) {
  const [value, setValue] = useState('details');
  const handleChange = (next: string) => {
    setValue(next);
    onChange(next);
  };

  return (
    <>
      <WithMore value={value} onValueChange={handleChange} />
      <output>{value}</output>
    </>
  );
}

/** The tab with this accessible name. */
const tab = (name: string) => screen.getByRole('tab', { name });

/** The More menu button, named "More" or "More <selected menu tab>". */
const more = () => screen.getByRole('button', { name: /^More/ });

describe('Tabs', () => {
  it('renders a tablist with tabs and shows the default panel', () => {
    render(<Basic />);

    expect(screen.getByRole('tablist', { name: 'Sections' })).toHaveAttribute(
      'aria-orientation',
      'horizontal',
    );
    expect(screen.getAllByRole('tab')).toHaveLength(4);
    expect(tab('One')).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel one');
  });

  it('activates a tab on click (uncontrolled)', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Basic onValueChange={onValueChange} />);

    await user.click(tab('Two'));

    expect(tab('Two')).toHaveAttribute('aria-selected', 'true');
    expect(tab('One')).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel two');
    expect(onValueChange).toHaveBeenCalledWith('two');
  });

  it('follows the value prop when controlled', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);

    expect(tab('Details')).toHaveAttribute('aria-selected', 'true');
    await user.click(tab('Overview'));

    expect(onChange).toHaveBeenCalledWith('overview');
    expect(screen.getByRole('status')).toHaveTextContent('overview');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Overview panel');
  });

  it('does not change a controlled value the parent keeps', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Basic value='one' onValueChange={onValueChange} />);

    await user.click(tab('Two'));

    expect(onValueChange).toHaveBeenCalledWith('two');
    expect(tab('One')).toHaveAttribute('aria-selected', 'true');
  });

  it('moves and activates with ArrowRight/ArrowLeft, skipping the disabled tab and looping', async () => {
    const user = userEvent.setup();
    render(<Basic />);

    await user.tab();
    expect(tab('One')).toHaveFocus();

    await user.keyboard('{ArrowRight}');
    expect(tab('Two')).toHaveFocus();
    expect(tab('Two')).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{ArrowRight}');
    expect(tab('Four')).toHaveFocus();
    expect(tab('Three')).toHaveAttribute('aria-selected', 'false');

    await user.keyboard('{ArrowRight}');
    expect(tab('One')).toHaveFocus();

    await user.keyboard('{ArrowLeft}');
    expect(tab('Four')).toHaveFocus();
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel four');
  });

  it('jumps with Home and End', async () => {
    const user = userEvent.setup();
    render(<Basic />);

    await user.tab();
    await user.keyboard('{End}');
    expect(tab('Four')).toHaveFocus();
    expect(tab('Four')).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{Home}');
    expect(tab('One')).toHaveFocus();
    expect(tab('One')).toHaveAttribute('aria-selected', 'true');
  });

  it('uses ArrowDown/ArrowUp and Home/End when vertical', async () => {
    const user = userEvent.setup();
    render(<Basic orientation='vertical' />);

    expect(screen.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical');
    await user.tab();

    await user.keyboard('{ArrowRight}');
    expect(tab('One')).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(tab('Two')).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(tab('Four')).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(tab('Two')).toHaveFocus();
    await user.keyboard('{End}');
    expect(tab('Four')).toHaveFocus();
    await user.keyboard('{Home}');
    expect(tab('One')).toHaveFocus();
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel one');
  });

  it('moves Tab focus from the active tab to the panel', async () => {
    const user = userEvent.setup();
    render(<Basic defaultValue='two' />);

    await user.tab();
    expect(tab('Two')).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('tabpanel')).toHaveFocus();
  });

  it('ignores clicks on a disabled tab', async () => {
    const user = userEvent.setup();
    render(<Basic />);

    expect(tab('Three')).toBeDisabled();
    await user.click(tab('Three'));
    expect(tab('One')).toHaveAttribute('aria-selected', 'true');
  });

  it('applies the underline style by default and the pill style on request', () => {
    const { unmount } = render(<Basic />);

    expect(screen.getByRole('tablist')).toHaveClass('border-b', 'border-neutral-300');
    expect(tab('One')).toHaveClass('border-b-2', 'data-[state=active]:border-b-primary-600');
    expect(tab('One')).not.toHaveClass('rounded-[0.5rem]');
    unmount();

    render(<Basic variant='pill' />);
    expect(screen.getByRole('tablist')).toHaveClass('gap-2');
    expect(screen.getByRole('tablist')).not.toHaveClass('border-b');
    expect(tab('One')).toHaveClass(
      'rounded-[0.5rem]',
      'data-[state=active]:bg-primary-100',
      'data-[state=active]:font-bold',
    );
    expect(tab('One')).not.toHaveClass('border-b-2');
  });

  it('puts the underline rule and bar on the left when vertical', () => {
    render(<Basic orientation='vertical' />);

    expect(screen.getByRole('tablist')).toHaveClass('flex-col', 'border-l');
    expect(tab('One')).toHaveClass('w-full', 'border-l-2', '-ml-px', 'px-4');
  });

  it.each([
    ['s', 'h-8', 'px-2', 'text-sm'],
    ['m', 'h-10', 'px-5', 'text-base'],
    ['l', 'h-12', 'px-5', 'text-lg'],
  ] as const)('sizes the tabs at %s', (size, height, padding, text) => {
    render(<Basic size={size} />);

    expect(tab('One')).toHaveClass(height, padding, text);
  });

  it('uses medium by default and the 3.4 focus outline', () => {
    render(<Basic />);

    expect(tab('One')).toHaveClass(
      'h-10',
      'focus-visible:outline-2',
      'focus-visible:outline-solid',
      'focus-visible:outline-offset-2',
      'focus-visible:outline-primary',
    );
  });

  it('keeps consumer classes on the list and triggers', () => {
    render(
      <Tabs defaultValue='a'>
        <TabsList className='border-neutral-200 px-2'>
          <TabsTrigger value='a' className='px-3'>
            A
          </TabsTrigger>
        </TabsList>
      </Tabs>,
    );

    expect(screen.getByRole('tablist')).toHaveClass('border-neutral-200', 'px-2');
    expect(screen.getByRole('tablist')).not.toHaveClass('border-neutral-300');
    expect(tab('A')).toHaveClass('px-3');
    expect(tab('A')).not.toHaveClass('px-5');
  });
});

describe('TabsMore', () => {
  it('renders a menu button after the tablist, not a tab', () => {
    render(<WithMore />);

    const moreButton = more();
    expect(moreButton).toHaveAttribute('aria-haspopup', 'menu');
    expect(moreButton).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('tablist')).not.toContainElement(moreButton);
    expect(screen.getAllByRole('tab')).toHaveLength(2);
    expect(moreButton).toHaveAttribute('data-active', 'false');
  });

  it('selects a hidden tab from the menu and marks More active', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<WithMore onValueChange={onValueChange} />);

    await user.click(more());
    const menu = await screen.findByRole('menu');
    expect(menu).toBeInTheDocument();
    await user.click(screen.getByRole('menuitem', { name: 'Reports' }));

    expect(onValueChange).toHaveBeenCalledWith('reports');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Reports panel');
    expect(more()).toHaveAttribute('data-active', 'true');
    // The selection is announced on More, and the panel is named after its menu tab.
    expect(more()).toHaveAccessibleName('More Reports');
    expect(screen.getByRole('tabpanel')).toHaveAccessibleName('Reports');
    expect(tab('Overview')).toHaveAttribute('aria-selected', 'false');

    await user.click(more());
    expect(await screen.findByRole('menuitem', { name: 'Reports' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    await user.keyboard('{Escape}');

    await user.click(tab('Details'));
    expect(more()).toHaveAttribute('data-active', 'false');
    expect(more()).toHaveAccessibleName('More');
    expect(screen.getByRole('tabpanel')).toHaveAccessibleName('Details');
  });

  it('keeps a menu tab selected when Shift+Tab goes back from More into the list', async () => {
    const user = userEvent.setup();
    render(<WithMore />);

    await user.click(tab('Details'));
    await user.click(more());
    await user.click(await screen.findByRole('menuitem', { name: 'Reports' }));
    await waitFor(() => expect(more()).toHaveFocus());

    await user.tab({ shift: true });
    expect(tab('Details')).toHaveFocus();
    expect(tab('Details')).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Reports panel');

    await user.keyboard('{Enter}');
    expect(tab('Details')).toHaveAttribute('aria-selected', 'true');
  });

  it('updates the controlled value from the menu', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);

    await user.click(more());
    await user.click(await screen.findByRole('menuitem', { name: 'Analytics' }));

    expect(onChange).toHaveBeenCalledWith('analytics');
    expect(screen.getByRole('status')).toHaveTextContent('analytics');
    expect(more()).toHaveAttribute('data-active', 'true');
  });

  it('is reached with Tab after the tablist and works from the keyboard', async () => {
    const user = userEvent.setup();
    render(<WithMore />);

    await user.tab();
    expect(tab('Overview')).toHaveFocus();
    await user.tab();
    const moreButton = more();
    expect(moreButton).toHaveFocus();

    await user.keyboard('{Enter}');
    await screen.findByRole('menu');
    await waitFor(() => expect(screen.getByRole('menuitem', { name: 'Analytics' })).toHaveFocus());
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Reports' })).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Reports panel');
    await waitFor(() => expect(moreButton).toHaveFocus());

    await user.tab();
    expect(screen.getByRole('tabpanel')).toHaveFocus();
  });

  it('closes on Escape and returns focus to More', async () => {
    const user = userEvent.setup();
    render(<WithMore />);

    const moreButton = more();
    moreButton.focus();
    await user.keyboard('{ArrowDown}');
    await screen.findByRole('menu');
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(moreButton).toHaveFocus();
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Overview panel');
  });

  it('does not select the first tab when Tab enters the list while a hidden tab is selected', async () => {
    const user = userEvent.setup();
    render(<WithMore defaultValue='analytics' />);

    await user.tab();
    expect(tab('Overview')).toHaveFocus();
    expect(tab('Overview')).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Analytics panel');

    await user.keyboard('{ArrowRight}');
    expect(tab('Details')).toHaveAttribute('aria-selected', 'true');
    expect(more()).toHaveAttribute('data-active', 'false');
  });

  it('skips disabled menu items', async () => {
    const user = userEvent.setup();
    render(<WithMore />);

    await user.click(more());
    const history = await screen.findByRole('menuitem', { name: 'History' });
    expect(history).toHaveAttribute('aria-disabled', 'true');
  });

  it('shares the tab look and sits under the vertical list', () => {
    render(<WithMore orientation='vertical' variant='pill' size='l' />);

    const moreButton = more();
    expect(moreButton).toHaveClass(
      'h-12',
      'w-full',
      'rounded-[0.5rem]',
      'data-[active=true]:bg-primary-100',
    );
    expect(moreButton.parentElement).toHaveClass('flex-col');
    expect(moreButton.querySelector('svg')).toBeInTheDocument();
  });
});

describe('Tabs accessibility', () => {
  it('has no axe violations (underline, pill, vertical, sizes)', async () => {
    const { container } = render(
      <div>
        <Basic />
        <Basic variant='pill' size='s' />
        <Basic orientation='vertical' size='l' />
      </div>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no axe violations with More, closed and open, and with a hidden tab selected', async () => {
    const user = userEvent.setup();
    const { container } = render(<WithMore defaultValue='reports' />);

    expect(await axe(container)).toHaveNoViolations();

    await user.click(more());
    await screen.findByRole('menu');
    // The portalled menu sits outside the test's landmarks; region is a page-level rule.
    expect(
      await axe(document.body, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations();
  });
});
