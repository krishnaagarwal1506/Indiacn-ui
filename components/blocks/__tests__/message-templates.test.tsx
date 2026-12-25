import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { createActionMessage } from '@/components/blocks/message-templates/action-message';
import {
  createMessage,
  type IMessageContent,
} from '@/components/blocks/message-templates/create-message';
import { createStatusMessage } from '@/components/blocks/message-templates/status-message';
import { createSubmissionMessage } from '@/components/blocks/message-templates/submission-message';
import {
  MessageTemplatesAction,
  MessageTemplatesSms,
} from '@/components/examples/blocks/message-templates-demo';

const ATTACK = `"><script>alert('x')</script><a href="https://evil.example">&`;

const CONTENT: IMessageContent = {
  subject: 'Subject',
  greeting: 'Dear Asha,',
  paragraphs: ['Hello'],
  details: [{ label: 'Reference', value: 'INC-1' }],
  department: { name: 'Revenue Department', government: 'Government of Maharashtra' },
  link: { label: 'Track', href: 'https://example.gov.in/a' },
  sms: 'Submitted.',
};

const APPLICATION = {
  recipientName: 'Asha',
  serviceName: 'Income Certificate',
  reference: 'INC-1',
  department: CONTENT.department,
  url: 'https://example.gov.in/a',
};

/** Parses the email the way a client would. */
const parse = (html: string) => new DOMParser().parseFromString(html, 'text/html');

/** The email with this address in its button. */
const withLink = (href: string) => () =>
  createMessage({ ...CONTENT, link: { label: 'Track', href } });

describe('message templates', () => {
  it('escapes every interpolated value', () => {
    const { html } = createMessage({
      lang: ATTACK,
      subject: ATTACK,
      greeting: ATTACK,
      paragraphs: [ATTACK],
      details: [{ label: ATTACK, value: ATTACK }],
      department: { name: ATTACK, government: ATTACK },
      link: { label: ATTACK, href: 'https://example.gov.in/?a="><script>&b=\'' },
      sms: ATTACK,
      banner: ATTACK,
      next: {
        title: ATTACK,
        description: ATTACK,
        steps: [{ title: ATTACK, date: ATTACK, description: ATTACK }],
      },
      stepLabels: { completed: ATTACK, active: ATTACK, pending: ATTACK },
    });
    const email = parse(html);

    expect(html).not.toMatch(/<script/i);
    expect(email.querySelectorAll('script')).toHaveLength(0);
    // Only the button is a link, and the text still reads as it was given.
    expect(email.querySelectorAll('a')).toHaveLength(1);
    expect(email.querySelector('h1')?.textContent).toBe(ATTACK);
    expect(email.documentElement.getAttribute('lang')).toBe(ATTACK);
  });

  it('escapes the values of the three ready-made messages', () => {
    const attacked = {
      recipientName: ATTACK,
      serviceName: ATTACK,
      reference: ATTACK,
      department: { name: ATTACK, government: ATTACK },
      url: 'https://example.gov.in/a',
    };
    const messages = [
      createSubmissionMessage({
        ...attacked,
        submittedOn: ATTACK,
        expectedBy: ATTACK,
        processingTime: ATTACK,
      }),
      createStatusMessage({
        ...attacked,
        currentStatus: ATTACK,
        previousStatus: ATTACK,
        updatedOn: ATTACK,
        summary: ATTACK,
      }),
      createActionMessage({
        ...attacked,
        requirement: ATTACK,
        deadline: ATTACK,
        reason: ATTACK,
        actionLabel: ATTACK,
      }),
    ];

    for (const { html } of messages) {
      expect(parse(html).querySelectorAll('script')).toHaveLength(0);
      expect(parse(html).querySelectorAll('a')).toHaveLength(1);
    }
  });

  it.each([
    'http://example.gov.in',
    'javascript:alert(1)',
    ' JavaScript:alert(1)',
    'data:text/html,hi',
    '//example.gov.in',
    '/applications/1',
    'https://example.gov.in@evil.example',
    'https://user:pass@example.gov.in',
    '',
  ])('refuses the link %j', href => {
    expect(withLink(href)).toThrow('https://');
  });

  it('puts the same https link in the email, its text part and the SMS', () => {
    const { html, text, sms } = withLink('https://example.gov.in/a?b=1&c=2')();

    expect(parse(html).querySelector('a')?.getAttribute('href')).toBe(
      'https://example.gov.in/a?b=1&c=2',
    );
    expect(text).toContain('Track: https://example.gov.in/a?b=1&c=2');
    expect(sms).toBe('Submitted. Track: https://example.gov.in/a?b=1&c=2');
  });

  it('keeps each value on one line, so it cannot add a header or a line', () => {
    const { subject, text, sms } = createMessage({
      ...CONTENT,
      subject: 'Hello\r\nBcc: someone@evil.example',
      greeting: 'Dear Asha,\n\nReference: FAKE-1',
      sms: 'Submitted.\nPay \u202enow',
    });

    expect(subject).toBe('Hello Bcc: someone@evil.example');
    expect(text).not.toMatch(/^Reference: FAKE-1$/m);
    expect(sms).toBe('Submitted. Pay now Track: https://example.gov.in/a');
  });

  it('writes a plain-text version with the details and the steps', () => {
    const { text, html } = createActionMessage({
      ...APPLICATION,
      requirement: 'Income proof',
      deadline: '15 Apr 2026',
      reason: 'We need a clearer copy.',
      steps: [{ title: 'Verification', date: '15 Apr', status: 'active', description: 'Paused.' }],
    });

    expect(text).toContain('Action required by 15 Apr 2026');
    expect(text).toContain('Application reference: INC-1');
    expect(text).toContain('1. Verification (Current step): 15 Apr\n   Paused.');
    expect(text).not.toMatch(/<[a-z]/i);
    expect(html).toContain('Current step');
  });

  it('puts the action first in the SMS', () => {
    const { sms } = createActionMessage({
      ...APPLICATION,
      requirement: 'Income proof',
      deadline: '15 Apr 2026',
      reason: 'We need a clearer copy.',
    });

    expect(sms).toMatch(/^Action required by 15 Apr 2026: Income proof\./);
  });

  it('uses only markup that mail clients support', () => {
    const { html } = createMessage(CONTENT);

    expect(html).not.toMatch(/var\(|<style|<img|class=|undefined/);
    expect(parse(html).querySelectorAll('table').length).toBeGreaterThan(1);
  });

  it('shows the email in a frame that can run nothing', () => {
    render(<MessageTemplatesAction />);
    const frame = screen.getByTitle(/^Email preview: Action required/);

    expect(frame).toHaveAttribute('sandbox', '');
    expect(frame.getAttribute('srcdoc')).toContain('Dear Ramesh Kumar,');
  });

  it('has no accessibility violations in the email itself', async () => {
    const { html } = createMessage({
      ...CONTENT,
      banner: 'Action required',
      next: { title: 'What happens next', steps: [{ title: 'Review', date: '12 Apr' }] },
    });
    const container = document.createElement('main');
    container.innerHTML = parse(html).body.innerHTML;
    document.body.append(container);

    expect(await axe(container)).toHaveNoViolations();
    container.remove();
  });

  it('has no accessibility violations in the preview', async () => {
    render(<MessageTemplatesSms />);

    expect(screen.getByText(/^Action required by 15 Apr 2026: Updated/)).toBeInTheDocument();
    expect(await axe(screen.getByRole('main'))).toHaveNoViolations();
  });
});
