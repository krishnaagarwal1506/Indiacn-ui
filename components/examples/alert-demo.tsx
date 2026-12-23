'use client';

import { useEffect, useRef, useState } from 'react';

import {
  Alert,
  AlertActions,
  AlertContent,
  AlertDescription,
  AlertFooter,
  AlertLink,
  AlertProgress,
  AlertTitle,
  ToastProvider,
  TToastPosition,
  useToast,
} from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

export function AlertDefault() {
  return (
    <Alert status='info'>
      <AlertTitle>Heads up!</AlertTitle>
      <AlertDescription>You can add components to your app using the cli.</AlertDescription>
    </Alert>
  );
}

export function AlertStatuses() {
  return (
    <div className='flex w-full flex-col gap-4'>
      <Alert status='info'>
        <AlertTitle>Information</AlertTitle>
        <AlertDescription>Detailed information regarding the info status message.</AlertDescription>
      </Alert>
      <Alert status='success'>
        <AlertTitle>Success</AlertTitle>
        <AlertDescription>
          Detailed information regarding the success status message.
        </AlertDescription>
      </Alert>
      <Alert status='warning'>
        <AlertTitle>Warning</AlertTitle>
        <AlertDescription>
          Detailed information regarding the warning status message.
        </AlertDescription>
      </Alert>
      <Alert status='error'>
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          Detailed information regarding the error status message.
        </AlertDescription>
      </Alert>
    </div>
  );
}

export function AlertDismissible() {
  return (
    <Alert status='warning' dismissible>
      <AlertTitle>Session expiring</AlertTitle>
      <AlertDescription>You will be signed out in two minutes.</AlertDescription>
    </Alert>
  );
}

export function AlertControlled() {
  const [open, setOpen] = useState(true);
  const handleShow = () => setOpen(true);

  return (
    <div className='flex w-full flex-col items-start gap-4'>
      <Button size='s' variant='outline' onClick={handleShow} disabled={open}>
        Show alert
      </Button>
      <Alert status='success' dismissible open={open} onOpenChange={setOpen}>
        <AlertTitle>Application submitted</AlertTitle>
        <AlertDescription>Reference number MH-2026-44815.</AlertDescription>
      </Alert>
    </div>
  );
}

export function AlertWithActions() {
  return (
    <Alert status='info' dismissible>
      <AlertTitle>New version available</AlertTitle>
      <AlertActions>
        <AlertLink href='#'>Update now</AlertLink>
      </AlertActions>
      <AlertDescription>Update to get the latest forms and fixes.</AlertDescription>
    </Alert>
  );
}

export function AlertWithProgress() {
  return (
    <Alert status='info'>
      <AlertTitle>Uploading documents</AlertTitle>
      <AlertDescription>Please keep this tab open until the upload finishes.</AlertDescription>
      <AlertProgress value={64} />
    </Alert>
  );
}

export function AlertWithFooter() {
  return (
    <Alert status='error' dismissible>
      <AlertTitle>Payment failed</AlertTitle>
      <AlertDescription>
        Your bank declined the transaction. No money was deducted.
      </AlertDescription>
      <AlertFooter>
        <Button size='s' variant='outline'>
          Try again
        </Button>
        <Button size='s' variant='text'>
          Contact support
        </Button>
      </AlertFooter>
    </Alert>
  );
}

export function AlertSystem() {
  return (
    <div className='flex w-full flex-col gap-4'>
      <Alert type='system' status='info' dismissible>
        <AlertContent>
          <AlertTitle>Scheduled maintenance</AlertTitle>
          <AlertDescription>The portal will be offline on Sunday from 1 to 3 AM.</AlertDescription>
        </AlertContent>
        <AlertActions>
          <AlertLink href='#'>Learn more</AlertLink>
        </AlertActions>
      </Alert>
      <Alert type='system' status='success'>
        <AlertContent>
          <AlertTitle>Success</AlertTitle>
          <AlertDescription>Your profile has been updated.</AlertDescription>
        </AlertContent>
      </Alert>
      <Alert type='system' status='warning'>
        <AlertContent>
          <AlertTitle>Warning</AlertTitle>
          <AlertDescription>Your documents expire in 7 days.</AlertDescription>
        </AlertContent>
      </Alert>
      <Alert type='system' status='error'>
        <AlertContent>
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>We could not reach the server.</AlertDescription>
        </AlertContent>
      </Alert>
    </div>
  );
}

export function AlertSystemLayouts() {
  return (
    <div className='flex w-full flex-col gap-4'>
      <Alert type='system' status='info' layout='center' dismissible>
        <AlertContent>
          <AlertTitle>Centre</AlertTitle>
          <AlertDescription>Content is centred in the banner.</AlertDescription>
          <AlertLink href='#'>Learn more</AlertLink>
        </AlertContent>
      </Alert>
      <Alert type='system' status='warning' layout='wide' dismissible>
        <AlertContent>
          <AlertTitle>Wide</AlertTitle>
          <AlertDescription>Content is inset 8.33% from the left edge.</AlertDescription>
        </AlertContent>
        <AlertActions>
          <AlertLink href='#'>Learn more</AlertLink>
        </AlertActions>
      </Alert>
      <Alert type='system' status='success' layout='narrow' dismissible>
        <AlertContent>
          <AlertTitle>Narrow</AlertTitle>
          <AlertDescription>Content is inset 25% on both sides.</AlertDescription>
        </AlertContent>
      </Alert>
    </div>
  );
}

const TOAST_POSITIONS: TToastPosition[] = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];

function ToastButtons({ onPosition }: { onPosition: (position: TToastPosition) => void }) {
  const { toast, update } = useToast();
  const uploadTimer = useRef<ReturnType<typeof setInterval>>(undefined);

  useEffect(() => () => clearInterval(uploadTimer.current), []);

  const showSuccess = () =>
    toast({
      status: 'success',
      title: 'Application submitted',
      description: 'Reference number MH-2026-44815.',
    });
  const showWithAction = () =>
    toast({
      status: 'error',
      title: 'Upload failed',
      description: 'The file exceeds the 5 MB limit.',
      actions: <AlertLink href='#'>Retry</AlertLink>,
    });
  const showWithProgress = () => {
    clearInterval(uploadTimer.current);
    let progress = 0;
    const id = toast({
      status: 'info',
      title: 'Uploading documents',
      description: 'Please keep this tab open.',
      progress,
      duration: 0,
    });
    uploadTimer.current = setInterval(() => {
      progress += 20;
      if (progress < 100) {
        update(id, { progress });
        return;
      }
      clearInterval(uploadTimer.current);
      update(id, {
        status: 'success',
        title: 'Upload complete',
        description: '3 documents uploaded.',
        progress: 100,
        duration: 5000,
      });
    }, 800);
  };
  const showAt = (position: TToastPosition) => () => {
    onPosition(position);
    toast({ status: 'info', title: 'Position', description: `Shown at the ${position} corner.` });
  };

  return (
    <div className='flex flex-col items-start gap-4'>
      <div className='flex flex-wrap gap-2'>
        <Button variant='outline' onClick={showSuccess}>
          Success toast
        </Button>
        <Button variant='outline' onClick={showWithAction}>
          Toast with action
        </Button>
        <Button variant='outline' onClick={showWithProgress}>
          Toast with progress
        </Button>
      </div>
      <div className='flex flex-wrap gap-2'>
        {TOAST_POSITIONS.map(position => (
          <Button key={position} size='s' variant='text' onClick={showAt(position)}>
            {position}
          </Button>
        ))}
      </div>
    </div>
  );
}

export function AlertToast() {
  const [position, setPosition] = useState<TToastPosition>('top-right');

  return (
    <ToastProvider position={position}>
      <ToastButtons onPosition={setPosition} />
    </ToastProvider>
  );
}
