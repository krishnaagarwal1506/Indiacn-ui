'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { DraftBanner, DraftStatus } from '@/components/ui/draft-status';
import { Tag } from '@/components/ui/tag';

const SAVE_MS = 1500;

export function DraftStatusDefault() {
  return <DraftStatus className='w-full' status='saved' time='3:14 PM' />;
}

export function DraftStatusTypes() {
  return (
    <div className='flex w-full flex-col gap-4'>
      <DraftStatus status='saving' />
      <DraftStatus status='saved' time='3:14 PM' />
      <DraftStatus status='success' time='3:14 PM' />
      <DraftStatus status='error' />
    </div>
  );
}

export function DraftStatusLive() {
  const [status, setStatus] = useState<'saving' | 'saved'>('saved');

  const handleSave = () => {
    setStatus('saving');
    setTimeout(() => setStatus('saved'), SAVE_MS);
  };

  return (
    <div className='flex w-full flex-col items-start gap-4'>
      <DraftStatus className='w-full' status={status} time='3:14 PM' />
      <Button size='s' variant='outline' onClick={handleSave}>
        Save draft
      </Button>
    </div>
  );
}

export function DraftStatusBanner() {
  return (
    <DraftBanner
      className='w-full'
      title='Resume your application'
      description='Income certificate. Last saved today at 3:14 PM.'
      tag={
        <Tag color='warning' size='s'>
          Expires in 5 days
        </Tag>
      }
      actions={
        <>
          <Button variant='text' color='danger'>
            Discard
          </Button>
          <Button>Resume</Button>
        </>
      }
    />
  );
}

export function DraftStatusExpired() {
  return (
    <DraftBanner
      className='w-full'
      tone='error'
      title='Your draft has expired'
      description='Drafts are kept for 30 days. Start a new application to continue.'
      actions={<Button>Start again</Button>}
    />
  );
}
