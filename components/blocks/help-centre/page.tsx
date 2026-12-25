'use client';

import { useState } from 'react';

import { CATEGORIES, CHANNELS, CENTRES, MESSAGES } from '@/components/blocks/help-centre/data';
import { HelpCentre } from '@/components/blocks/help-centre/help-centre';

/** Help articles, contact options, chat and complaints. Replace the sample data and handlers with your own. */
export default function Page() {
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
    />
  );
}
