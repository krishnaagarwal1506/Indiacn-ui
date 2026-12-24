'use client';

import { useState } from 'react';

import {
  HelpCentre,
  type IChatMessage,
  type IHelpCategory,
  type IHelpCentreProps,
  type IServiceCentre,
} from '@/components/blocks/help-centre';
import { Body1, Body2 } from '@/components/ui/typography';

const CATEGORIES: IHelpCategory[] = [
  {
    id: 'application',
    title: 'Application issues',
    articles: [
      {
        id: 'track',
        title: 'How do I track my application?',
        body: (
          <>
            <Body1>
              Sign in to the portal, open My applications and select your active application. The
              status tracker shows every step: submitted, documents verified, under review and
              decision.
            </Body1>
            <Body1>The date you can expect a decision is shown next to the current step.</Body1>
          </>
        ),
      },
      {
        id: 'rejected',
        title: 'My application was rejected. What do I do next?',
        body: (
          <Body2>
            Open the application to read the reason. You can correct the details and apply again, or
            file an appeal from the same page.
          </Body2>
        ),
      },
      {
        id: 'documents',
        title: 'How do I upload missing documents?',
        body: (
          <Body2>
            Open the application and select Resubmit documents. Upload a clear PDF, JPG or PNG file
            of up to 5 MB.
          </Body2>
        ),
      },
    ],
  },
  {
    id: 'certificates',
    title: 'Certificates and downloads',
    articles: [
      {
        id: 'receive',
        title: 'When will I receive my certificate?',
        body: <Body2>We send an SMS as soon as your certificate is ready to download.</Body2>,
      },
      {
        id: 'digilocker',
        title: 'How do I save a certificate to DigiLocker?',
        body: <Body2>Open the certificate and select Save to DigiLocker.</Body2>,
      },
    ],
  },
  {
    id: 'payments',
    title: 'Payments and refunds',
    articles: [
      {
        id: 'failed',
        title: 'Money was deducted but my payment failed',
        body: (
          <Body2>
            Check the payment status in My applications before you pay again. If it still shows as
            failed, contact support with your transaction number.
          </Body2>
        ),
      },
    ],
  },
  {
    id: 'account',
    title: 'Account and sign in',
    articles: [
      {
        id: 'mobile',
        title: 'How do I change my mobile number?',
        body: (
          <Body2>Open Profile, select Mobile number and confirm the new one with an OTP.</Body2>
        ),
      },
    ],
  },
];

const CHANNELS = {
  phone: { number: '1800-000-0000', note: 'Toll free, Monday to Saturday, 9 AM to 6 PM' },
  chat: { available: true, note: 'Available now. Estimated wait: 1 to 2 minutes' },
  email: { address: 'support@example.gov.in', note: 'We reply within 2 working days' },
};

const CENTRES: IServiceCentre[] = [
  {
    id: 'pune-12',
    name: 'CSC Sector 12, Pune City',
    address: '45 Patel Nagar, Sector 12, Pune 411001',
    note: '1.2 km away. Open Monday to Saturday, 9 AM to 6 PM',
    directionsHref: '#directions-pune-12',
  },
  {
    id: 'pune-shivaji',
    name: 'CSC Shivaji Nagar',
    address: '8 Station Road, Shivaji Nagar, Pune 411005',
    note: '3.4 km away. Open Monday to Friday, 10 AM to 5 PM',
    directionsHref: '#directions-pune-shivaji',
  },
  {
    id: 'nashik',
    name: 'CSC Panchavati',
    address: '21 Market Road, Panchavati, Nashik 422003',
    note: 'Open Monday to Saturday, 9 AM to 6 PM',
    directionsHref: '#directions-nashik',
  },
];

const MESSAGES: IChatMessage[] = [
  {
    id: 'm1',
    from: 'agent',
    author: 'Priya, support agent',
    time: '10:41 AM',
    text: 'Namaste. How can I help you today?',
  },
  {
    id: 'm2',
    from: 'citizen',
    author: 'You',
    time: '10:42 AM',
    text: 'I applied for an income certificate on 1 April. It still says under review.',
  },
  {
    id: 'm3',
    from: 'agent',
    author: 'Priya, support agent',
    time: '10:43 AM',
    text: 'Please share your application number. Do not share your Aadhaar number or an OTP.',
  },
];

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

export function HelpCentreLanding() {
  return <HelpCentreDemo />;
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
