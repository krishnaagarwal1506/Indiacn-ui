'use client';

import { Footprints, Mail, MessagesSquare, Phone } from 'lucide-react';
import { ReactNode } from 'react';

import { BackButton } from '@/components/blocks/help-centre/help-parts';
import { FlowHeader } from '@/components/blocks/portal-shell/flow-shell';
import { Button } from '@/components/ui/button';
import { Link } from '@/components/ui/link';
import { Body2, Label1 } from '@/components/ui/typography';

import type { IHelpChannels, IScreenProps } from '@/components/blocks/help-centre/types';

/** One way to reach the support team. */
function ChannelRow({
  icon,
  title,
  note,
  children,
}: {
  icon: ReactNode;
  title: string;
  note: ReactNode;
  children: ReactNode;
}) {
  return (
    <li className='mobile:flex-col mobile:items-stretch flex items-center justify-between gap-4 rounded-lg border border-neutral-200 p-4'>
      <div className='flex min-w-0 items-center gap-4'>
        <div
          aria-hidden
          className='bg-primary-50 text-primary-800 flex size-10 shrink-0 items-center justify-center rounded-full [&>svg]:size-5'
        >
          {icon}
        </div>
        <div className='flex min-w-0 flex-col gap-1'>
          <Label1 className='text-neutral text-base leading-6 font-semibold'>{title}</Label1>
          <Body2 className='break-words text-neutral-700'>{note}</Body2>
        </div>
      </div>
      {children}
    </li>
  );
}

interface IContactOptionsProps extends IScreenProps {
  channels: IHelpChannels;
  onBack: () => void;
  onChat: () => void;
  onComplaint: () => void;
  onFindCentre: () => void;
}

/** Phone, chat, email and walk-in support. */
function ContactOptions({
  channels: { phone, chat, email },
  onBack,
  onChat,
  onComplaint,
  onFindCentre,
  focusOnMount,
}: IContactOptionsProps) {
  return (
    <>
      <BackButton onClick={onBack} />
      <FlowHeader
        focusOnMount={focusOnMount}
        title='Still need help?'
        description='Contact our support team. We are here to help.'
      />
      <ul role='list' className='flex flex-col gap-3'>
        {phone && (
          <ChannelRow
            icon={<Phone />}
            title='Phone support'
            note={
              <>
                {phone.number}
                <br />
                {phone.note}
              </>
            }
          >
            <Button asChild className='mobile:min-h-11'>
              <a href={`tel:${phone.number.replace(/[^\d+]/g, '')}`}>Call now</a>
            </Button>
          </ChannelRow>
        )}
        {chat && (
          <ChannelRow icon={<MessagesSquare />} title='Live chat' note={chat.note}>
            <Button onClick={onChat} disabled={!chat.available} className='mobile:min-h-11'>
              Start chat
            </Button>
          </ChannelRow>
        )}
        {email && (
          <ChannelRow
            icon={<Mail />}
            title='Email support'
            note={
              <>
                {email.address}
                <br />
                {email.note}
              </>
            }
          >
            <Button asChild className='mobile:min-h-11'>
              <a href={`mailto:${email.address}`}>Send email</a>
            </Button>
          </ChannelRow>
        )}
        <ChannelRow
          icon={<Footprints />}
          title='Walk-in centre'
          note='Visit your nearest Common Service Centre'
        >
          <Button variant='outline' onClick={onFindCentre} className='mobile:min-h-11'>
            Find a centre
          </Button>
        </ChannelRow>
      </ul>
      <Link asChild size='s' className='min-h-11 self-center text-center'>
        <button type='button' onClick={onComplaint}>
          File a complaint about this portal
        </button>
      </Link>
    </>
  );
}

export { ContactOptions };
