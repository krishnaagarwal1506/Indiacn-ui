'use client';

import { useState } from 'react';

import { CATEGORIES, CHANNELS, CENTRES, MESSAGES } from '@/components/blocks/help-centre/data';
import { HelpCentre, type IHelpCentreProps } from '@/components/blocks/help-centre/help-centre';
import { Body1 } from '@/components/ui/typography';

export { default as HelpCentreLanding } from '@/components/blocks/help-centre/page';

/** Keeps the messages, as your app would. */
function HelpCentreDemo(
  props: Pick<
    IHelpCentreProps,
    'defaultView' | 'defaultArticleId' | 'layout' | 'aside' | 'agentTyping'
  >,
) {
  const [messages, setMessages] = useState(MESSAGES);
  // Send the message to your chat service here. A returned `error` is shown to the citizen.
  const handleSend = (text: string) => {
    setMessages(current => [
      ...current,
      { id: `m${current.length + 1}`, from: 'citizen', author: 'You', time: '10:44 AM', text },
    ]);
  };
  // Save the complaint here and return its reference number.
  const handleComplaint = () => ({ reference: 'GRV-2026-004512' });
  const handleRate = () => undefined;

  return (
    <HelpCentre
      homeHref='#home'
      categories={CATEGORIES}
      channels={CHANNELS}
      centres={CENTRES}
      messages={messages}
      onSendMessage={handleSend}
      onSubmitComplaint={handleComplaint}
      onRateChat={handleRate}
      complaintNote='Report an issue with this portal. We will reply within 2 working days.'
      {...props}
    />
  );
}

export function HelpCentreLandingColumn() {
  return (
    <HelpCentreDemo
      layout='column'
      aside={
        <div className='flex max-w-md flex-col gap-3'>
          <Body1 className='text-3xl leading-10 font-semibold'>We are here to help</Body1>
          <Body1>Find an answer, talk to an agent, or visit a service centre near you.</Body1>
        </div>
      }
    />
  );
}

export function HelpCentreLandingFull() {
  return <HelpCentreDemo layout='full' />;
}

export function HelpCentreArticle() {
  return <HelpCentreDemo defaultView='article' defaultArticleId='track' />;
}

export function HelpCentreContact() {
  return <HelpCentreDemo defaultView='contact' />;
}

export function HelpCentreChat() {
  return <HelpCentreDemo defaultView='chat' />;
}

export function HelpCentreChatActive() {
  return <HelpCentreDemo defaultView='chat-active' agentTyping='Priya' />;
}

export function HelpCentreChatEnded() {
  return <HelpCentreDemo defaultView='chat-ended' />;
}

export function HelpCentreComplaint() {
  return <HelpCentreDemo defaultView='complaint' />;
}

export function HelpCentreCentres() {
  return <HelpCentreDemo defaultView='centres' />;
}
