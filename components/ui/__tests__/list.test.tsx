import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  List,
  ListItem,
  ListItemCheck,
  ListItemEnd,
  ListItemIndicator,
  ListItemRow,
  ListItemStart,
} from '@/components/ui/list';

const OPTIONS = ['Email', 'SMS', 'Post'] as const;

/** A plain list of button rows. */
function PlainList(props: { size?: 's' | 'm' | 'l' | 'xl'; status?: 'error' | 'success' }) {
  return (
    <List aria-label='Menu' {...props}>
      <ListItem>
        <ListItemRow active>
          <ListItemStart>Profile</ListItemStart>
          <ListItemEnd>12</ListItemEnd>
        </ListItemRow>
      </ListItem>
      <ListItem>
        <ListItemRow>
          <ListItemStart>Documents</ListItemStart>
        </ListItemRow>
      </ListItem>
      <ListItem>
        <ListItemRow disabled>
          <ListItemStart>Disabled</ListItemStart>
        </ListItemRow>
      </ListItem>
    </List>
  );
}

/** Controlled single select list. */
function ControlledSingle({ onChange }: { onChange: (value: string) => void }) {
  const [value, setValue] = useState('Email');
  const handleChange = (next: string) => {
    setValue(next);
    onChange(next);
  };

  return (
    <List type='single' value={value} onValueChange={handleChange} aria-label='Contact'>
      {OPTIONS.map(option => (
        <ListItem key={option}>
          <ListItemRow value={option}>
            <ListItemStart>{option}</ListItemStart>
            <ListItemEnd>
              <ListItemCheck />
            </ListItemEnd>
          </ListItemRow>
        </ListItem>
      ))}
    </List>
  );
}

describe('List', () => {
  it('renders a list of button rows with slots', () => {
    render(<PlainList />);

    expect(screen.getByRole('list', { name: 'Menu' })).toHaveAttribute('data-slot', 'list');
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByRole('button', { name: /Profile/ })).toHaveAttribute('type', 'button');
    expect(screen.getByText('12')).toHaveAttribute('data-slot', 'list-item-end');
  });

  it('marks the active row with aria-current and data-active', () => {
    render(<PlainList />);

    const active = screen.getByRole('button', { name: /Profile/ });
    expect(active).toHaveAttribute('aria-current', 'true');
    expect(active).toHaveAttribute('data-active');
    expect(screen.getByRole('button', { name: 'Documents' })).not.toHaveAttribute('aria-current');
  });

  it('disables a row and skips it in the tab order', async () => {
    const user = userEvent.setup();
    render(<PlainList />);

    const disabled = screen.getByRole('button', { name: 'Disabled' });
    expect(disabled).toBeDisabled();
    expect(disabled).toHaveAttribute('data-disabled');

    await user.tab();
    expect(screen.getByRole('button', { name: /Profile/ })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Documents' })).toHaveFocus();
    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it('disables an asChild row with aria-disabled and tabIndex -1', () => {
    render(
      <List>
        <ListItem>
          <ListItemRow asChild disabled>
            <a href='#x'>Link</a>
          </ListItemRow>
        </ListItem>
      </List>,
    );

    const link = screen.getByRole('link', { name: 'Link' });
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link).toHaveAttribute('tabindex', '-1');
  });

  it('activates button rows with Enter and Space', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <List>
        <ListItem>
          <ListItemRow onClick={onClick}>
            <ListItemStart>Row</ListItemStart>
          </ListItemRow>
        </ListItem>
      </List>,
    );

    await user.tab();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it.each([
    ['s', ['min-h-8', 'px-5', 'py-3'], 'text-sm'],
    ['m', ['min-h-10', 'p-4'], 'text-sm'],
    ['l', ['min-h-14', 'p-6'], 'text-base'],
    ['xl', ['min-h-[4.5rem]', 'p-6'], 'text-base'],
  ] as const)('applies the %s size to rows and slots', (size, row, text) => {
    render(<PlainList size={size} />);

    expect(screen.getByRole('button', { name: 'Documents' })).toHaveClass(...row);
    expect(screen.getByText('Documents')).toHaveClass(text);
  });

  it('defaults to size m and the default status', () => {
    render(<PlainList />);

    const row = screen.getByRole('button', { name: 'Documents' });
    expect(row).toHaveClass('min-h-10', 'p-4', 'hover:bg-neutral-200', 'active:bg-neutral-300');
    expect(screen.getByText('Documents')).toHaveClass('text-neutral');
  });

  it.each(['error', 'success', 'warning'] as const)('applies the %s status classes', status => {
    render(<PlainList status={status as 'error'} />);

    expect(screen.getByRole('button', { name: 'Documents' })).toHaveClass(
      `hover:bg-${status}-100`,
      `active:bg-${status}-200`,
      `data-[active]:bg-${status}-300`,
    );
    expect(screen.getByText('Documents')).toHaveClass(`text-${status}-800`);
    expect(screen.getByText('12')).toHaveClass(`text-${status}-800`);
  });

  it('drops hover and pressed colours from non-interactive rows', () => {
    render(
      <List>
        <ListItem>
          <ListItemRow asChild interactive={false}>
            <div>Static</div>
          </ListItemRow>
        </ListItem>
      </List>,
    );

    const row = screen.getByText('Static');
    expect(row).toHaveClass('cursor-default');
    expect(row).not.toHaveClass('hover:bg-neutral-200');
  });

  it('has no axe violations', async () => {
    const { container } = render(<PlainList />);

    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('List selection', () => {
  it('renders a listbox of options with aria-selected (uncontrolled single)', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <List type='single' defaultValue='Email' onValueChange={onValueChange} aria-label='Contact'>
        {OPTIONS.map(option => (
          <ListItem key={option}>
            <ListItemRow value={option}>{option}</ListItemRow>
          </ListItem>
        ))}
      </List>,
    );

    const listbox = screen.getByRole('listbox', { name: 'Contact' });
    expect(listbox).not.toHaveAttribute('aria-multiselectable');
    expect(screen.getByRole('option', { name: 'Email' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('option', { name: 'SMS' })).toHaveAttribute('aria-selected', 'false');

    await user.click(screen.getByRole('option', { name: 'SMS' }));
    expect(onValueChange).toHaveBeenCalledWith('SMS');
    expect(screen.getByRole('option', { name: 'SMS' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('option', { name: 'SMS' })).toHaveAttribute('data-active');
    expect(screen.getByRole('option', { name: 'Email' })).toHaveAttribute('aria-selected', 'false');
  });

  it('follows the value prop when controlled', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ControlledSingle onChange={onChange} />);

    await user.click(screen.getByRole('option', { name: 'Post' }));
    expect(onChange).toHaveBeenCalledWith('Post');
    expect(screen.getByRole('option', { name: 'Post' })).toHaveAttribute('aria-selected', 'true');
  });

  it('keeps a controlled list unchanged without onValueChange updates', async () => {
    const user = userEvent.setup();
    render(
      <List type='single' value='Email' aria-label='Contact'>
        {OPTIONS.map(option => (
          <ListItem key={option}>
            <ListItemRow value={option}>{option}</ListItemRow>
          </ListItem>
        ))}
      </List>,
    );

    await user.click(screen.getByRole('option', { name: 'SMS' }));
    expect(screen.getByRole('option', { name: 'Email' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('option', { name: 'SMS' })).toHaveAttribute('aria-selected', 'false');
  });

  it('toggles several values in a multiple list', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <List
        type='multiple'
        defaultValue={['SMS']}
        onValueChange={onValueChange}
        aria-label='Channels'
      >
        {OPTIONS.map(option => (
          <ListItem key={option}>
            <ListItemRow value={option}>
              <ListItemIndicator />
              {option}
            </ListItemRow>
          </ListItem>
        ))}
      </List>,
    );

    expect(screen.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true');
    await user.click(screen.getByRole('option', { name: 'Email' }));
    expect(onValueChange).toHaveBeenLastCalledWith(['SMS', 'Email']);
    await user.click(screen.getByRole('option', { name: 'SMS' }));
    expect(onValueChange).toHaveBeenLastCalledWith(['Email']);
    expect(screen.getByRole('option', { name: 'Email' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('option', { name: 'SMS' })).toHaveAttribute('aria-selected', 'false');
  });

  it('roves focus with the arrow keys, Home and End and selects with Enter and Space', async () => {
    const user = userEvent.setup();
    render(
      <>
        <List type='single' defaultValue='SMS' aria-label='Contact'>
          {OPTIONS.map(option => (
            <ListItem key={option}>
              <ListItemRow value={option}>{option}</ListItemRow>
            </ListItem>
          ))}
        </List>
        <button type='button'>After</button>
      </>,
    );

    const [email, sms, post] = OPTIONS.map(name => screen.getByRole('option', { name }));
    expect(sms).toHaveAttribute('tabindex', '0');
    expect(email).toHaveAttribute('tabindex', '-1');

    await user.tab();
    expect(sms).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(post).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(post).toHaveFocus();
    await user.keyboard('{Home}');
    expect(email).toHaveFocus();
    await user.keyboard('{End}');
    expect(post).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(sms).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(email).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(email).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{ArrowDown}');
    await user.keyboard(' ');
    expect(sms).toHaveAttribute('aria-selected', 'true');

    // One tab stop: Tab leaves the list.
    await user.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
  });

  it('skips disabled options with the arrow keys', async () => {
    const user = userEvent.setup();
    render(
      <List type='single' aria-label='Contact'>
        <ListItem>
          <ListItemRow value='a'>A</ListItemRow>
        </ListItem>
        <ListItem>
          <ListItemRow value='b' disabled>
            B
          </ListItemRow>
        </ListItem>
        <ListItem>
          <ListItemRow value='c'>C</ListItemRow>
        </ListItem>
      </List>,
    );

    await user.tab();
    expect(screen.getByRole('option', { name: 'A' })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('option', { name: 'C' })).toHaveFocus();
  });

  it('draws checkbox and radio marks as presentational', () => {
    const { container } = render(
      <List type='single' aria-label='Contact'>
        <ListItem>
          <ListItemRow value='a'>
            <ListItemIndicator type='radio' />A
          </ListItemRow>
        </ListItem>
      </List>,
    );

    const mark = container.querySelector('[data-slot="list-item-indicator"]');
    expect(mark).toHaveAttribute('aria-hidden', 'true');
    expect(mark).toHaveClass('rounded-full');
  });

  it('has no axe violations as a listbox', async () => {
    const { container } = render(<ControlledSingle onChange={vi.fn()} />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
