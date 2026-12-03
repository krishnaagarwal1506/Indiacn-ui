'use client';

import { useState } from 'react';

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

function ToastButtons() {
  const { toast } = useToast();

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
  const showWithProgress = () =>
    toast({
      status: 'info',
      title: 'Uploading documents',
      description: 'Please keep this tab open.',
      progress: 64,
      duration: 8000,
    });

  return (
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
  );
}

export function AlertToast() {
  return (
    <ToastProvider>
      <ToastButtons />
    </ToastProvider>
  );
}
