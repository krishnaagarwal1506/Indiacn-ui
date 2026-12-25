'use client';

import { ThumbsDown, ThumbsUp } from 'lucide-react';
import { useRef, useState } from 'react';

import { FlowActions, FlowHeader } from '@/components/blocks/portal-shell/flow-shell';
import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { Button } from '@/components/ui/button';
import { Body2 } from '@/components/ui/typography';

import type { IScreenProps } from '@/components/blocks/help-centre/types';

interface ILiveChatEndedProps extends IScreenProps {
  onDone: () => void;
  onRate?: (helpful: boolean) => void;
}

/** Asks how the chat went. */
function LiveChatEnded({ onDone, onRate, focusOnMount }: ILiveChatEndedProps) {
  const [rated, setRated] = useState(false);
  const thanksRef = useRef<HTMLDivElement>(null);
  const rate = (helpful: boolean) => {
    setRated(true);
    onRate?.(helpful);
    // The pressed button goes away, so move on to the reply.
    thanksRef.current?.focus();
  };
  const handleYes = () => rate(true);
  const handleNo = () => rate(false);

  return (
    <>
      <FlowHeader
        focusOnMount={focusOnMount}
        tone='success'
        title='Your chat has ended'
        description='Thank you for talking to our support team.'
      />
      {onRate && (
        <section className='flex flex-col items-center gap-4 rounded-lg border border-neutral-200 p-4'>
          <SectionTitle>How was your experience?</SectionTitle>
          <div ref={thanksRef} tabIndex={-1} role='status' className='text-center outline-none'>
            <Body2 className='text-neutral-700'>
              {rated ? 'Thank you for your feedback.' : 'Did we solve your problem?'}
            </Body2>
          </div>
          {!rated && (
            <div className='flex gap-3'>
              <Button
                variant='outline'
                prefixIcon={<ThumbsUp aria-hidden />}
                onClick={handleYes}
                className='mobile:min-h-11'
              >
                Yes
              </Button>
              <Button
                variant='outline'
                prefixIcon={<ThumbsDown aria-hidden />}
                onClick={handleNo}
                className='mobile:min-h-11'
              >
                No
              </Button>
            </div>
          )}
        </section>
      )}
      <FlowActions>
        <Button onClick={onDone}>Back to help centre</Button>
      </FlowActions>
    </>
  );
}

export { LiveChatEnded };
