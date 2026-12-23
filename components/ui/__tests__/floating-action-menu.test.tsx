import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Phone, Plus } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  FloatingActionMenu,
  FloatingActionMenuContent,
  FloatingActionMenuItem,
  FloatingActionMenuTrigger,
  type TFloatingActionMenuVariant,
} from '@/components/ui/floating-action-menu';

/** A menu with two actions. */
function Example({
  variant,
  onCall,
}: {
  variant?: TFloatingActionMenuVariant;
  onCall?: () => void;
}) {
  return (
    <FloatingActionMenu variant={variant}>
      <FloatingActionMenuTrigger aria-label='Quick actions' />
      <FloatingActionMenuContent>
        <FloatingActionMenuItem label='Add' icon={<Plus />} />
        <FloatingActionMenuItem label='Call' icon={<Phone />} onSelect={onCall} />
      </FloatingActionMenuContent>
    </FloatingActionMenu>
  );
}

describe('FloatingActionMenu', () => {
  it('is a closed menu button at first', () => {
    render(<Example />);

    const trigger = screen.getByRole('button', { name: 'Quick actions' });
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('opens from the keyboard, moves with arrows and runs the action', async () => {
    const user = userEvent.setup();
    const onCall = vi.fn();
    render(<Example onCall={onCall} />);

    await user.tab();
    await user.keyboard('{Enter}');
    await waitFor(() => expect(screen.getByRole('menuitem', { name: 'Add' })).toHaveFocus());
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Call' })).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(onCall).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
  });

  it('closes on Escape and returns focus to the trigger', async () => {
    const user = userEvent.setup();
    render(<Example />);
    const trigger = screen.getByRole('button', { name: 'Quick actions' });

    await user.click(trigger);
    await screen.findByRole('menu');
    await user.keyboard('{Escape}');

    await waitFor(() => expect(trigger).toHaveFocus());
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('shows text only in the labelled variant, and names every item in all of them', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Example variant='labelled' />);
    await user.click(screen.getByRole('button'));
    expect(await screen.findByRole('menuitem', { name: 'Call' })).toHaveTextContent('Call');
    unmount();

    render(<Example variant='spaced' />);
    await user.click(screen.getByRole('button'));
    const item = await screen.findByRole('menuitem', { name: 'Call' });
    expect(item).toHaveTextContent('');
    expect(item).toHaveAttribute('title', 'Call');
  });

  it.each(['joined', 'spaced', 'labelled'] as const)(
    'has no accessibility violations when %s and open',
    async variant => {
      const user = userEvent.setup();
      render(<Example variant={variant} />);
      await user.click(screen.getByRole('button'));

      expect(await axe(await screen.findByRole('menu'))).toHaveNoViolations();
    },
  );
});
