'use client';

import { SendHorizontal } from 'lucide-react';
import { ChangeEvent, FormEvent, useCallback, useEffect, useId, useRef, useState } from 'react';

import { ChatMessage } from '@/components/blocks/help-centre/chat-message';
import { ActionError } from '@/components/blocks/help-centre/help-parts';
import { FlowHeader } from '@/components/blocks/portal-shell/flow-shell';
import { useAction } from '@/components/blocks/portal-shell/use-action';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Body3 } from '@/components/ui/typography';

import type {
  IChatMessage,
  IHelpActionResult,
  IScreenProps,
  TAnswer,
} from '@/components/blocks/help-centre/types';

const MESSAGE_MAX = 500;

/** How near the end of the chat, in pixels, still counts as reading the latest message. */
const CHAT_END_GAP = 80;

interface ILiveChatProps extends IScreenProps {
  messages: IChatMessage[];
  onSendMessage: (text: string) => TAnswer<IHelpActionResult>;
  onEnd: () => void;
  agentTyping?: string;
}

/** The conversation. New messages are read out by the log when the screen reader is free. */
function LiveChat({ messages, onSendMessage, onEnd, agentTyping, focusOnMount }: ILiveChatProps) {
  const inputId = useId();
  const [text, setText] = useState('');
  const { pending, error, run } = useAction();
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const atEnd = useRef(true);

  // Follow the conversation, unless the citizen has scrolled up to read.
  useEffect(() => {
    const log = logRef.current;
    if (log && atEnd.current) log.scrollTop = log.scrollHeight;
  }, [messages.length]);

  const handleScroll = useCallback(() => {
    const log = logRef.current;
    if (log) atEnd.current = log.scrollHeight - log.scrollTop - log.clientHeight < CHAT_END_GAP;
  }, []);
  const handleText = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => setText(event.target.value),
    [],
  );
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const message = text.trim();
    inputRef.current?.focus();
    if (!message) return;
    atEnd.current = true;
    if (!(await run(() => onSendMessage(message)))) return;
    // Keep anything typed while the message was on its way.
    setText(current => (current.trim() === message ? '' : current));
  };

  return (
    <>
      <div className='flex flex-wrap items-start justify-between gap-3'>
        <FlowHeader focusOnMount={focusOnMount} title='Live chat support' />
        <Button variant='outline' color='danger' onClick={onEnd} className='mobile:min-h-11'>
          End chat
        </Button>
      </div>
      <div
        ref={logRef}
        role='log'
        aria-label='Chat messages'
        // Lets the keyboard scroll the conversation.
        tabIndex={0}
        onScroll={handleScroll}
        className='focus-visible:shadow-focus-ring bg-neutral-0 h-80 overflow-y-auto rounded-lg border border-neutral-200 p-4 focus-visible:outline-hidden'
      >
        <ul role='list' className='flex min-h-full flex-col justify-end gap-4'>
          {messages.map(message => (
            <ChatMessage key={message.id} message={message} />
          ))}
        </ul>
      </div>
      <Body3 role='status' className='-mt-4 min-h-4 text-neutral-700'>
        {agentTyping ? `${agentTyping} is typing` : ''}
      </Body3>
      <form onSubmit={handleSubmit} className='-mt-2 flex flex-col gap-1'>
        <Label htmlFor={inputId}>Your message</Label>
        <div className='flex items-center gap-2'>
          <Input
            ref={inputRef}
            id={inputId}
            value={text}
            onChange={handleText}
            maxLength={MESSAGE_MAX}
            autoComplete='off'
            status={error ? 'error' : 'default'}
            aria-describedby={error ? `${inputId}-error` : undefined}
            containerClassName='min-w-0 flex-1'
          />
          <Button
            type='submit'
            iconButton
            loading={pending}
            aria-label='Send message'
            className='mobile:size-12'
          >
            <SendHorizontal aria-hidden />
          </Button>
        </div>
        <div id={`${inputId}-error`}>
          <ActionError>{error}</ActionError>
        </div>
      </form>
    </>
  );
}

export { LiveChat };
