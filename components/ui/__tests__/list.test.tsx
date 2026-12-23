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

/** Click handler that makes a row a button. */
const noop = () => {};

/** A plain list: a navigation link, a button row, a disabled button row and a static row. */
function PlainList(props: { size?: 's' | 'm' | 'l' | 'xl'; status?: 'error' | 'success' }) {
  return (
    <List aria-label='Menu' {...props}>
      <ListItem>
        <ListItemRow asChild active>
          <a href='#profile'>
            <ListItemStart>Profile</ListItemStart>
            <ListItemEnd>12</ListItemEnd>
          </a>
        </ListItemRow>
      </ListItem>
      <ListItem>
        <ListItemRow onClick={noop}>
          <ListItemStart>Documents</ListItemStart>
        </ListItemRow>
      </ListItem>
      <ListItem>
        <ListItemRow onClick={noop} disabled>
          <ListItemStart>Disabled</ListItemStart>
        </ListItemRow>
      </ListItem>
      <ListItem>
        <ListItemRow>
          <ListItemStart>Read only</ListItemStart>
          <ListItemEnd>Value</ListItemEnd>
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
  it('renders rows with span slots, so a button row holds only phrasing content', () => {
    render(<PlainList />);

    expect(screen.getByRole('list', { name: 'Menu' })).toHaveAttribute('data-slot', 'list');
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
    const row = screen.getByRole('button', { name: 'Documents' });
    expect(row).toHaveAttribute('type', 'button');
    expect(row.querySelector('div')).toBeNull();
    expect(screen.getByText('Documents').tagName).toBe('SPAN');
    expect(screen.getByText('12')).toHaveAttribute('data-slot', 'list-item-end');
    expect(screen.getByText('12').tagName).toBe('SPAN');
  });

  it('renders a row with nothing to do as a static div, out of the tab order', async () => {
    const user = userEvent.setup();
    render(<PlainList />);

    const row = screen.getByText('Read only').closest('[data-slot=list-item-row]');
    expect(row?.tagName).toBe('DIV');
    expect(row).not.toHaveAttribute('tabindex');
    expect(row).toHaveClass('cursor-default');
    expect(screen.queryByRole('button', { name: /Read only/ })).not.toBeInTheDocument();

    await user.tab();
    expect(screen.getByRole('link', { name: /Profile/ })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Documents' })).toHaveFocus();
    // The disabled button and the static row are skipped.
    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it('lets interactive override the default', () => {
    render(
      <List>
        <ListItem>
          <ListItemRow interactive type='submit'>
            Submit
          </ListItemRow>
        </ListItem>
        <ListItem>
          <ListItemRow interactive={false}>Static</ListItemRow>
        </ListItem>
      </List>,
    );

    expect(screen.getByRole('button', { name: 'Submit' })).toHaveAttribute('type', 'submit');
    expect(screen.getByText('Static').tagName).toBe('DIV');
  });

  it('marks the current navigation row with aria-current and data-active', () => {
    render(<PlainList />);

    const active = screen.getByRole('link', { name: /Profile/ });
    expect(active).toHaveAttribute('aria-current', 'true');
    expect(active).toHaveAttribute('data-active');
    expect(screen.getByRole('button', { name: 'Documents' })).not.toHaveAttribute('aria-current');
  });

  it('disables a button row', () => {
    render(<PlainList />);

    const disabled = screen.getByRole('button', { name: 'Disabled' });
    expect(disabled).toBeDisabled();
    expect(disabled).toHaveAttribute('data-disabled');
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
    ['s', 'min-h-8', 'text-sm'],
    ['m', 'min-h-10', 'text-sm'],
    ['l', 'min-h-14', 'text-base'],
    ['xl', 'min-h-[4.5rem]', 'text-base'],
  ] as const)('passes size %s from the list to every row and slot', (size, rowHeight, text) => {
    render(<PlainList size={size} />);

    for (const row of document.querySelectorAll('[data-slot=list-item-row]')) {
      expect(row).toHaveClass(rowHeight);
    }
    for (const start of document.querySelectorAll('[data-slot=list-item-start]')) {
      expect(start).toHaveClass(text);
    }
  });

  it.each(['error', 'success', 'warning'] as const)(
    'colours %s text and icons with the semantic status tokens (correct in dark mode)',
    status => {
      render(<PlainList status={status as 'error'} />);

      for (const slot of document.querySelectorAll(
        '[data-slot=list-item-start], [data-slot=list-item-end]',
      )) {
        expect(slot).toHaveClass(`text-${status}-text`);
        expect(slot.className).toContain(`]:text-${status}-icon`);
        expect(slot.className).not.toMatch(/dark:/);
      }
    },
  );

  it('tints a switch row while its switch is on (3.4 .ux4g-toggles.active)', () => {
    render(
      <List>
        <ListItem>
          <ListItemRow interactive={false}>
            <ListItemStart>Alerts</ListItemStart>
            <ListItemEnd>
              <button type='button' role='switch' aria-checked='true' aria-label='Alerts' />
            </ListItemEnd>
          </ListItemRow>
        </ListItem>
      </List>,
    );

    const row = screen.getByText('Alerts').closest('[data-slot=list-item-row]');
    expect(row).toHaveClass('has-[[role=switch][aria-checked=true]]:bg-primary-50');
    expect(row).not.toHaveAttribute('aria-current');
  });

  it('turns the check mark and indicator transitions off under reduced motion', () => {
    const { container } = render(
      <List type='single' aria-label='Contact'>
        <ListItem>
          <ListItemRow value='a'>
            <ListItemIndicator />A<ListItemCheck data-testid='check' />
          </ListItemRow>
        </ListItem>
      </List>,
    );

    expect(screen.getByTestId('check')).toHaveClass('motion-reduce:transition-none');
    expect(container.querySelector('[data-slot=list-item-indicator]')).toHaveClass(
      'motion-reduce:transition-none',
    );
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

  it('keeps the selected row selected when clicked again, without calling onValueChange', async () => {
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

    await user.click(screen.getByRole('option', { name: 'Email' }));
    expect(screen.getByRole('option', { name: 'Email' })).toHaveAttribute('aria-selected', 'true');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  /** Only one option may hold the tab stop. */
  const tabStops = () =>
    screen.getAllByRole('option').filter(option => option.getAttribute('tabindex') === '0');

  it('gives only the first option the tab stop when nothing is selected', async () => {
    const user = userEvent.setup();
    render(
      <List type='multiple' aria-label='Channels'>
        {OPTIONS.map(option => (
          <ListItem key={option}>
            <ListItemRow value={option}>{option}</ListItemRow>
          </ListItem>
        ))}
      </List>,
    );

    expect(tabStops()).toEqual([screen.getByRole('option', { name: 'Email' })]);
    await user.tab();
    expect(screen.getByRole('option', { name: 'Email' })).toHaveFocus();
  });

  it.each([
    ['a controlled empty value', '', undefined],
    ['a disabled selected row', 'SMS', 'SMS'],
  ] as const)('stays reachable with Tab with %s', async (_, value, disabled) => {
    const user = userEvent.setup();
    render(
      <List type='single' value={value} aria-label='Contact'>
        {OPTIONS.map(option => (
          <ListItem key={option}>
            <ListItemRow value={option} disabled={option === disabled}>
              {option}
            </ListItemRow>
          </ListItem>
        ))}
      </List>,
    );

    expect(tabStops()).toEqual([screen.getByRole('option', { name: 'Email' })]);
    await user.tab();
    expect(screen.getByRole('option', { name: 'Email' })).toHaveFocus();
  });

  it('moves the tab stop when the selected row is filtered out', async () => {
    const user = userEvent.setup();
    const Filtered = ({ shown }: { shown: readonly string[] }) => (
      <List type='single' defaultValue='Post' aria-label='Contact'>
        {shown.map(option => (
          <ListItem key={option}>
            <ListItemRow value={option}>{option}</ListItemRow>
          </ListItem>
        ))}
      </List>
    );
    const { rerender } = render(<Filtered shown={OPTIONS} />);
    expect(tabStops()).toEqual([screen.getByRole('option', { name: 'Post' })]);

    rerender(<Filtered shown={['Email', 'SMS']} />);

    expect(tabStops()).toEqual([screen.getByRole('option', { name: 'Email' })]);
    await user.tab();
    expect(screen.getByRole('option', { name: 'Email' })).toHaveFocus();
  });

  it('warns in development when a row in a selection list has no value', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      render(
        <List type='single' aria-label='Contact'>
          <ListItem>
            <ListItemRow value='a'>A</ListItemRow>
          </ListItem>
          <ListItem>
            <ListItemRow onClick={noop}>No value</ListItemRow>
          </ListItem>
        </List>,
      );

      expect(warn).toHaveBeenCalledWith(expect.stringContaining('needs a `value`'));
    } finally {
      warn.mockRestore();
    }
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
