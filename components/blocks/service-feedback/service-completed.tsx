'use client';

import { Download, FileCheck, FolderLock } from 'lucide-react';
import { useState } from 'react';

import { FlowActions, FlowHeader } from '@/components/blocks/portal-shell/flow-shell';
import { useAction } from '@/components/blocks/portal-shell/use-action';
import { ActionError } from '@/components/blocks/service-feedback/action-error';
import { Button } from '@/components/ui/button';
import { InputMessage } from '@/components/ui/input';
import { Link } from '@/components/ui/link';
import { Body2, Label1 } from '@/components/ui/typography';

import type { IServiceDocument, TFeedbackAnswer } from '@/components/blocks/service-feedback/types';

interface IServiceCompletedProps {
  document: IServiceDocument;
  description: string;
  onRate: () => void;
  focusOnMount?: boolean;
  onSaveToDigiLocker?: () => TFeedbackAnswer;
}

/** The finished document, and the way to the rating. */
function ServiceCompleted({
  document: { name, note, viewHref, downloadHref },
  description,
  onRate,
  focusOnMount,
  onSaveToDigiLocker,
}: IServiceCompletedProps) {
  const [saved, setSaved] = useState(false);
  const { pending, error, run } = useAction();
  const handleSave = async () => {
    if (saved || !onSaveToDigiLocker) return;
    if (await run(onSaveToDigiLocker)) setSaved(true);
  };

  return (
    <>
      <FlowHeader
        focusOnMount={focusOnMount}
        tone='success'
        title='Service completed'
        description={description}
      />
      <div className='flex flex-wrap items-center justify-between gap-3 rounded-lg border border-neutral-200 p-4'>
        <div className='flex min-w-0 flex-1 items-center gap-3'>
          <FileCheck aria-hidden className='text-primary size-6 shrink-0' />
          <div className='flex min-w-0 flex-col'>
            <Label1 className='text-neutral wrap-anywhere'>{name}</Label1>
            <Body2 className='text-neutral-700'>{note}</Body2>
          </div>
        </div>
        <Link href={viewHref} aria-label={`View ${name}`} className='mobile:min-h-11'>
          View
        </Link>
      </div>
      <div className='flex flex-col gap-3'>
        {onSaveToDigiLocker && (
          <Button
            onClick={handleSave}
            loading={pending}
            prefixIcon={<FolderLock aria-hidden />}
            className='mobile:min-h-12'
          >
            {saved ? 'Saved to DigiLocker' : 'Save to DigiLocker'}
          </Button>
        )}
        <Button
          asChild
          variant='outline'
          prefixIcon={<Download aria-hidden />}
          className='mobile:min-h-12'
        >
          <a href={downloadHref} download>
            Download again
          </a>
        </Button>
        <div role='status' className='empty:hidden'>
          {saved && <InputMessage status='success'>{name} is now in your DigiLocker.</InputMessage>}
        </div>
        <ActionError>{error}</ActionError>
      </div>
      <FlowActions>
        <Button variant='text' onClick={onRate}>
          Rate this service
        </Button>
      </FlowActions>
    </>
  );
}

export { ServiceCompleted };
