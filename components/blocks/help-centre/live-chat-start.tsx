'use client';

import { useCallback } from 'react';

import { ActionError, BackButton } from '@/components/blocks/help-centre/help-parts';
import { FlowActions, FlowHeader } from '@/components/blocks/portal-shell/flow-shell';
import { useAction } from '@/components/blocks/portal-shell/use-action';
import { useIsMounted } from '@/components/blocks/portal-shell/use-is-mounted';
import { Alert, AlertContent, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Body1 } from '@/components/ui/typography';

import type {
  IHelpActionResult,
  IHelpChannels,
  IScreenProps,
  TAnswer,
} from '@/components/blocks/help-centre/types';

interface ILiveChatStartProps extends IScreenProps {
  channels: IHelpChannels;
  onBack: () => void;
  onStarted: () => void;
  onStartChat?: () => TAnswer<IHelpActionResult>;
}

/** Says whether an agent is free, and starts the chat. */
function LiveChatStart({
  channels: { chat, email },
  onBack,
  onStarted,
  onStartChat,
  focusOnMount,
}: ILiveChatStartProps) {
  const { pending, error, run } = useAction();
  const isMounted = useIsMounted();
  const available = chat?.available ?? false;
  const handleStart = useCallback(async () => {
    // Someone who left this screen while it connected stays where they are.
    if ((await run(() => onStartChat?.())) && isMounted()) onStarted();
  }, [run, onStartChat, onStarted, isMounted]);

  return (
    <>
      <BackButton onClick={onBack} />
      <FlowHeader
        focusOnMount={focusOnMount}
        title='Live chat support'
        description='Chat with a support agent for help with your application.'
      />
      <Alert
        type='system'
        status={available ? 'success' : 'warning'}
        statusLabel={false}
        className='rounded-lg px-4'
      >
        <AlertContent className='flex-col gap-1'>
          <AlertTitle>{available ? 'An agent is available' : 'No agent is available'}</AlertTitle>
          {chat && <AlertDescription>{chat.note}</AlertDescription>}
        </AlertContent>
      </Alert>
      <Body1 className='text-neutral-700'>
        Keep your application number ready. Never share your password, PIN or OTP in the chat.
      </Body1>
      <ActionError>{error}</ActionError>
      <FlowActions>
        <Button onClick={handleStart} loading={pending} disabled={!available}>
          Start chat session
        </Button>
        {email && (
          <Button asChild variant='outline'>
            <a href={`mailto:${email.address}`}>Email support instead</a>
          </Button>
        )}
      </FlowActions>
    </>
  );
}

export { LiveChatStart };
