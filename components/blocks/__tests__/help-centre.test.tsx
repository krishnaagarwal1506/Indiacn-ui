import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { HelpCentre } from '@/components/blocks/help-centre';
import {
  HelpCentreArticle,
  HelpCentreCentres,
  HelpCentreChat,
  HelpCentreChatActive,
  HelpCentreChatEnded,
  HelpCentreComplaint,
  HelpCentreContact,
  HelpCentreLanding,
} from '@/components/examples/blocks/help-centre-demo';

type TProps = ComponentProps<typeof HelpCentre>;

const PROPS: TProps = {
  header: null,
  categories: [
    {
      id: 'a',
      title: 'Application issues',
      articles: [
        { id: 'track', title: 'How do I track it?', body: 'Open My applications.' },
        { id: 'fix', title: 'How do I fix it?', body: 'Select Edit.' },
      ],
    },
  ],
  channels: {
    phone: { number: '1800-000-0000', note: 'Toll free' },
    chat: { available: true, note: '1 minute' },
    email: { address: 'help@example.gov.in', note: '2 days' },
  },
  messages: [{ id: '1', from: 'agent', author: 'Priya', text: 'Hello', time: '10:00 AM' }],
  centres: [
    { id: 'p', name: 'CSC Pune', address: 'Pune 411001', directionsHref: '#pune' },
    { id: 'n', name: 'CSC Nashik', address: 'Nashik 422003' },
  ],
  onSendMessage: () => undefined,
  onSubmitComplaint: () => undefined,
};

/** Root-level function "renderHelp" should have a JSDoc comment */
const renderHelp = (props: Partial<TProps> = {}) => render(<HelpCentre {...PROPS} {...props} />);
/** Root-level function "click" should have a JSDoc comment */
const click = async (name: string | RegExp) => {
  await act(async () => fireEvent.click(screen.getByRole('button', { name })));
};
/** Root-level function "type" should have a JSDoc comment */
const type = (name: string | RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(name), { target: { value } });

describe('HelpCentre articles', () => {
  it('finds an article, opens it and moves focus to its heading', async () => {
    const onViewChange = vi.fn();
    renderHelp({ onViewChange });
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'track' } });
    expect(screen.getByRole('status')).toHaveTextContent('1 article found');

    await click('How do I track it?');

    expect(onViewChange).toHaveBeenCalledWith('article', 'track');
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    expect(screen.getByRole('button', { name: 'How do I fix it?' })).toBeInTheDocument();
  });

  it('says when no article matches', () => {
    renderHelp();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'zzz' } });

    expect(screen.getByRole('heading', { name: 'No articles found' })).toBeInTheDocument();
  });
});

describe('HelpCentre chat', () => {
  it('links phone and email, and starts a chat', async () => {
    const onStartChat = vi.fn();
    renderHelp({ defaultView: 'contact', onStartChat });
    expect(screen.getByRole('link', { name: 'Call now' })).toHaveAttribute(
      'href',
      'tel:18000000000',
    );
    await click('Start chat');
    await click('Start chat session');

    expect(onStartChat).toHaveBeenCalledOnce();
    expect(screen.getByRole('log', { name: 'Chat messages' })).toHaveTextContent('Hello');
  });

  it('stays on the start screen when the chat cannot start', async () => {
    renderHelp({ defaultView: 'chat', onStartChat: () => Promise.reject(new Error('offline')) });
    await click('Start chat session');

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.queryByRole('log')).not.toBeInTheDocument();
  });

  it('sends a message once, clears the field and keeps focus in it', async () => {
    let finish = () => {};
    const onSendMessage = vi.fn(() => new Promise<void>(resolve => (finish = resolve)));
    renderHelp({ defaultView: 'chat-active', onSendMessage });
    const input = screen.getByLabelText('Your message');
    type('Your message', '  My number is 42 ');
    await click('Send message');
    fireEvent.submit(input.closest('form')!);

    expect(onSendMessage).toHaveBeenCalledOnce();
    expect(onSendMessage).toHaveBeenCalledWith('My number is 42');
    expect(screen.getByRole('button', { name: 'Send message' })).toHaveAttribute(
      'aria-busy',
      'true',
    );
    await act(async () => finish());
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
  });

  it('keeps the message when sending fails', async () => {
    renderHelp({ defaultView: 'chat-active', onSendMessage: () => ({ error: 'Not sent.' }) });
    type('Your message', 'Hello');
    await click('Send message');

    expect(screen.getByRole('alert')).toHaveTextContent('Not sent.');
    expect(screen.getByLabelText('Your message')).toHaveValue('Hello');
  });

  it('asks for a rating after the chat ends', async () => {
    const onEndChat = vi.fn();
    const onRateChat = vi.fn();
    renderHelp({ defaultView: 'chat-active', onEndChat, onRateChat });
    await click('End chat');
    await click('No');

    expect(onEndChat).toHaveBeenCalledOnce();
    expect(onRateChat).toHaveBeenCalledWith(false);
    expect(screen.getByRole('status')).toHaveTextContent('Thank you for your feedback.');
    expect(screen.getByRole('status')).toHaveFocus();
  });
});

describe('HelpCentre complaint', () => {
  it('lists the missing fields and moves focus to the first', async () => {
    const onSubmitComplaint = vi.fn();
    renderHelp({ defaultView: 'complaint', onSubmitComplaint });
    await click('Submit complaint');

    const subject = screen.getByLabelText(/Subject/);
    expect(subject).toHaveFocus();
    expect(subject).toHaveAccessibleDescription('Enter a subject.');
    expect(screen.getByRole('link', { name: 'Select a category.' })).toHaveAttribute(
      'href',
      `#${screen.getByLabelText(/Category/).id}`,
    );
    expect(onSubmitComplaint).not.toHaveBeenCalled();
  });

  it('sends the complaint and shows its reference number', async () => {
    const onSubmitComplaint = vi.fn(async () => ({ reference: 'GRV-1' }));
    renderHelp({ defaultView: 'complaint', onSubmitComplaint });
    type(/Subject/, 'Login');
    type(/Category/, 'Other');
    type(/Description/, 'It fails.');
    await click('Submit complaint');

    expect(onSubmitComplaint).toHaveBeenCalledWith({
      subject: 'Login',
      category: 'Other',
      description: 'It fails.',
    });
    expect(screen.getByRole('heading', { name: 'Complaint submitted' })).toHaveFocus();
    expect(screen.getByText(/GRV-1/)).toBeInTheDocument();
  });
});

describe('HelpCentre service centres', () => {
  it('filters the list on the page', () => {
    renderHelp({ defaultView: 'centres' });
    expect(screen.getByRole('link', { name: /Get directions to CSC Pune/ })).toHaveAttribute(
      'href',
      '#pune',
    );
    type('PIN code or city', '422003');

    expect(screen.getByRole('status')).toHaveTextContent('1 centre found');
    expect(within(screen.getByRole('list')).getByText('CSC Nashik')).toBeInTheDocument();
  });

  it('searches on the server when asked to', async () => {
    const onSearchCentres = vi.fn(() => ({ error: 'Search is not available.' }));
    renderHelp({ defaultView: 'centres', onSearchCentres });
    type('PIN code or city', 'Delhi');
    await click('Search');

    expect(onSearchCentres).toHaveBeenCalledWith('Delhi');
    expect(screen.getByRole('alert')).toHaveTextContent('Search is not available.');
  });
});

describe('HelpCentre accessibility', () => {
  it.each([
    ['landing', HelpCentreLanding],
    ['article', HelpCentreArticle],
    ['contact', HelpCentreContact],
    ['chat', HelpCentreChat],
    ['active chat', HelpCentreChatActive],
    ['ended chat', HelpCentreChatEnded],
    ['complaint', HelpCentreComplaint],
    ['centres', HelpCentreCentres],
  ])('has no violations on the %s screen', async (_name, Screen) => {
    const { container } = render(<Screen />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
